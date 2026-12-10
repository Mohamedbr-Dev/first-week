import os
from contextlib import asynccontextmanager
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  registers the tables
from app.auth import LOGIN_LIMIT, LOGIN_WINDOW, SIGNUP_LIMIT, SIGNUP_WINDOW, RateLimiter
from app.auth import router as auth_router
from app.saves import router as saves_router
from app.db import Base, make_engine, make_sessions


def async_url(url: str) -> str:
    """Hosted Postgres gives a plain postgres:// URL; asyncpg needs its own scheme and ssl option."""
    parts = urlsplit(url)
    if parts.scheme not in ("postgres", "postgresql"):
        return url
    query = []
    for key, value in parse_qsl(parts.query):
        if key == "sslmode":
            query.append(("ssl", value))
        elif key != "channel_binding":  # not an asyncpg option
            query.append((key, value))
    return urlunsplit(parts._replace(scheme="postgresql+asyncpg", query=urlencode(query)))


def create_app(
    database_url: str,
    jwt_secret: str,
    allowed_origins: list[str],
    trust_proxy: bool = False,
    signup_limit: int = SIGNUP_LIMIT,
) -> FastAPI:
    engine = make_engine(async_url(database_url))

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        yield
        await engine.dispose()

    # No public API docs: the only client is the game.
    app = FastAPI(title="First Week API", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.state.sessions = make_sessions(engine)
    app.state.jwt_secret = jwt_secret
    app.state.trust_proxy = trust_proxy
    app.state.login_limiter = RateLimiter(LOGIN_LIMIT, LOGIN_WINDOW)
    app.state.signup_limiter = RateLimiter(signup_limit, SIGNUP_WINDOW)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Authorization", "Content-Type", "X-Save-Base"],
    )
    app.include_router(auth_router, prefix="/api/auth")
    app.include_router(saves_router, prefix="/api")

    @app.get("/api/health")
    async def health():
        return {"status": "ok"}

    return app


def _from_env() -> FastAPI:
    secret = os.environ.get("JWT_SECRET")
    if not secret or len(secret) < 32:
        raise RuntimeError("JWT_SECRET must be set, 32 characters or more")
    origins = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]
    trust_proxy = os.environ.get("TRUST_PROXY") == "1"
    # Only the end-to-end tests raise it: they sign up many players from one address.
    signup_limit = int(os.environ.get("SIGNUP_LIMIT", SIGNUP_LIMIT))
    return create_app(os.environ["DATABASE_URL"], secret, origins, trust_proxy, signup_limit)


app = _from_env() if os.environ.get("DATABASE_URL") else None
