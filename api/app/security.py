"""Password hashing and tokens. No database access here."""
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

ALGORITHM = "HS256"
TOKEN_DAYS = 7
# Compared against when the email is unknown, so both failures take as long.
_DUMMY_HASH = bcrypt.hashpw(b"not-a-real-password", bcrypt.gensalt()).decode()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


MAX_PASSWORD_BYTES = 72  # bcrypt's limit


def check_password(password: str, hashed: str | None) -> bool:
    raw = password.encode()
    too_long = len(raw) > MAX_PASSWORD_BYTES
    # Still hash something, so a refusal takes as long as a real check.
    ok = bcrypt.checkpw(raw[:MAX_PASSWORD_BYTES], (hashed or _DUMMY_HASH).encode())
    return ok and hashed is not None and not too_long


def create_token(user_id: str, secret: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(days=TOKEN_DAYS)
    return jwt.encode({"sub": user_id, "exp": expires}, secret, algorithm=ALGORITHM)


def read_token(token: str, secret: str) -> str | None:
    """The user id in a valid token, or None."""
    try:
        payload = jwt.decode(token, secret, algorithms=[ALGORITHM], options={"require": ["exp", "sub"]})
    except jwt.PyJWTError:
        return None
    return payload["sub"] if isinstance(payload.get("sub"), str) else None
