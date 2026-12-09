import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  registers the tables
from app.auth import LOGIN_LIMIT, LOGIN_WINDOW, RateLimiter
from app.auth import router as auth_router
from app.saves import router as saves_router
from app.db import Base, make_engine, make_sessions


def create_app(database_url: str, jwt_secret: str, allowed_origins: list[str]) -> FastAPI:
    engine = make_engine(database_url)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        yield
        await engine.dispose()

    app = FastAPI(title="First Week API", lifespan=lifespan)
    app.state.sessions = make_sessions(engine)
    app.state.jwt_secret = jwt_secret
    app.state.login_limiter = RateLimiter(LOGIN_LIMIT, LOGIN_WINDOW)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Authorization", "Content-Type"],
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
    return create_app(os.environ["DATABASE_URL"], secret, origins)


app = _from_env() if os.environ.get("DATABASE_URL") else None
