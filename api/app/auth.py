import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import User
from app.security import check_password, create_token, hash_password, read_token

router = APIRouter()
_bearer = HTTPBearer(auto_error=False)

LOGIN_LIMIT = 10
LOGIN_WINDOW = 60.0
# Sign-ups cost a bcrypt hash and a row each: a few per address every ten minutes.
SIGNUP_LIMIT = 5
SIGNUP_WINDOW = 600.0


class RateLimiter:
    """At most `limit` calls per key in a sliding window. In memory: one process is enough here."""

    def __init__(self, limit: int, window: float):
        self.limit, self.window = limit, window
        self.calls: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        if len(self.calls) > 1000:
            self._forget_quiet(now)
        calls = self.calls[key]
        while calls and now - calls[0] > self.window:
            calls.popleft()
        if len(calls) >= self.limit:
            return False
        calls.append(now)
        return True

    def _forget_quiet(self, now: float) -> None:
        for key in [k for k, calls in self.calls.items() if not calls or now - calls[-1] > self.window]:
            del self.calls[key]


def client_ip(request: Request) -> str:
    """The player's address, for the rate limits.

    Behind the proxy (Render, with Cloudflare in front) the last X-Forwarded-For entry is one of
    Cloudflare's servers and changes with every request, and the entries before it come from the
    client. Cloudflare puts the address that connected to it in CF-Connecting-IP and overwrites any
    value the client sent, so that header comes first. The last X-Forwarded-For entry stays as the
    fallback for a proxy without Cloudflare."""
    if request.app.state.trust_proxy:
        connecting = request.headers.get("cf-connecting-ip", "").strip()
        if connecting:
            return connecting
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"


def _email(value: object) -> object:
    return value.strip().lower() if isinstance(value, str) else value


class SignupIn(BaseModel):
    email: EmailStr
    name: str
    password: str

    _normal_email = field_validator("email", mode="before")(_email)

    @field_validator("name")
    @classmethod
    def _name(cls, value: str) -> str:
        value = value.strip()
        if not 1 <= len(value) <= 60:
            raise ValueError("name must be 1 to 60 characters")
        return value

    @field_validator("password")
    @classmethod
    def _password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("password must be at least 8 characters")
        if len(value.encode()) > 72:
            raise ValueError("password must be at most 72 bytes")
        return value


class LoginIn(BaseModel):
    email: str
    password: str

    _normal_email = field_validator("email", mode="before")(_email)


class UserOut(BaseModel):
    id: str
    email: str
    name: str


class TokenOut(BaseModel):
    token: str
    user: UserOut


async def get_db(request: Request):
    async with request.app.state.sessions() as session:
        yield session


def _out(user: User, secret: str) -> TokenOut:
    return TokenOut(token=create_token(user.id, secret), user=UserOut(id=user.id, email=user.email, name=user.name))


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: AsyncSession = Depends(get_db),
) -> User:
    user_id = credentials and read_token(credentials.credentials, request.app.state.jwt_secret)
    user = user_id and await db.get(User, user_id)
    if not user:
        raise HTTPException(401, "bad_token", headers={"WWW-Authenticate": "Bearer"})
    return user


@router.post("/signup", status_code=201, response_model=TokenOut)
async def signup(body: SignupIn, request: Request, db: AsyncSession = Depends(get_db)):
    if not request.app.state.signup_limiter.allow(client_ip(request)):
        raise HTTPException(429, "too_many_attempts")
    if await db.scalar(select(User).where(User.email == body.email)):
        raise HTTPException(409, "email_taken")
    user = User(email=body.email, name=body.name, password_hash=hash_password(body.password))
    db.add(user)
    try:
        await db.commit()
    except IntegrityError:  # the same email, signed up a moment ago
        raise HTTPException(409, "email_taken")
    return _out(user, request.app.state.jwt_secret)


@router.post("/login", response_model=TokenOut)
async def login(body: LoginIn, request: Request, db: AsyncSession = Depends(get_db)):
    if not request.app.state.login_limiter.allow(client_ip(request)):
        raise HTTPException(429, "too_many_attempts")
    user = await db.scalar(select(User).where(User.email == body.email))
    if not check_password(body.password, user.password_hash if user else None):
        raise HTTPException(401, "bad_credentials")
    return _out(user, request.app.state.jwt_secret)


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)):
    return UserOut(id=user.id, email=user.email, name=user.name)
