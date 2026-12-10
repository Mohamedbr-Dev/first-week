import sqlite3
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from tests.conftest import ORIGIN, SECRET, auth, signup


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_signup_returns_token_and_user(client):
    res = signup(client)
    assert res.status_code == 201
    body = res.json()
    assert body["token"]
    assert body["user"]["email"] == "sara@example.com"
    assert body["user"]["name"] == "Sara"
    assert body["user"]["id"]


def test_signup_same_email_any_case_is_409(client):
    assert signup(client, email="A@x.io").status_code == 201
    res = signup(client, email="a@x.io ")
    assert res.status_code == 409
    assert res.json() == {"detail": "email_taken"}


def test_signup_short_password_is_422(client):
    assert signup(client, password="7chars!").status_code == 422


def test_signup_bad_email_is_422(client):
    assert signup(client, email="not-an-email").status_code == 422


def test_signup_empty_name_is_422(client):
    assert signup(client, name="   ").status_code == 422


def test_login_ok(client):
    signup(client)
    res = client.post("/api/auth/login", json={"email": "SARA@example.com", "password": "long-enough"})
    assert res.status_code == 200
    assert res.json()["user"]["name"] == "Sara"


def test_login_wrong_password_and_unknown_email_same_401(client):
    signup(client)
    wrong = client.post("/api/auth/login", json={"email": "sara@example.com", "password": "nope-nope"})
    unknown = client.post("/api/auth/login", json={"email": "who@example.com", "password": "nope-nope"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json() == {"detail": "bad_credentials"}


def test_login_eleventh_attempt_in_a_minute_is_429(client):
    signup(client)
    for _ in range(10):
        client.post("/api/auth/login", json={"email": "sara@example.com", "password": "nope-nope"})
    res = client.post("/api/auth/login", json={"email": "sara@example.com", "password": "long-enough"})
    assert res.status_code == 429
    assert res.json() == {"detail": "too_many_attempts"}


def test_me_with_token(client):
    token = signup(client).json()["token"]
    res = client.get("/api/auth/me", headers=auth(token))
    assert res.status_code == 200
    assert res.json()["email"] == "sara@example.com"


def test_me_with_bad_and_expired_token_is_401(client):
    user_id = signup(client).json()["user"]["id"]
    expired = jwt.encode(
        {"sub": user_id, "exp": datetime.now(timezone.utc) - timedelta(minutes=1)}, SECRET, algorithm="HS256"
    )
    forged = jwt.encode({"sub": user_id}, "another-secret-that-is-long-enough!", algorithm="HS256")
    for headers in [auth("garbage"), auth(expired), auth(forged), {}]:
        res = client.get("/api/auth/me", headers=headers)
        assert res.status_code == 401
        assert res.json() == {"detail": "bad_token"}


def test_password_not_stored_plain(client, tmp_path):
    signup(client)
    row = sqlite3.connect(tmp_path / "t.db").execute("select password_hash from users").fetchone()
    assert row[0] != "long-enough"
    assert bcrypt.checkpw(b"long-enough", row[0].encode())


def test_cors_allows_listed_origin_only(client):
    ok = client.options(
        "/api/auth/login", headers={"Origin": ORIGIN, "Access-Control-Request-Method": "POST"}
    )
    bad = client.options(
        "/api/auth/login", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"}
    )
    assert ok.headers.get("access-control-allow-origin") == ORIGIN
    assert "access-control-allow-origin" not in bad.headers


def test_database_url_normalised():
    from app.main import async_url

    assert async_url("postgres://u:p@h/db") == "postgresql+asyncpg://u:p@h/db"
    assert async_url("postgresql://u:p@h/db?sslmode=require") == "postgresql+asyncpg://u:p@h/db?ssl=require"
    assert (
        async_url("postgresql://u:p@h/db?sslmode=require&channel_binding=require")
        == "postgresql+asyncpg://u:p@h/db?ssl=require"
    )
    assert async_url("sqlite+aiosqlite:///./x.db") == "sqlite+aiosqlite:///./x.db"


def test_login_with_very_long_password_is_401_not_500(client):
    signup(client)
    res = client.post("/api/auth/login", json={"email": "sara@example.com", "password": "x" * 100})
    assert res.status_code == 401
    assert res.json() == {"detail": "bad_credentials"}


def test_forged_forwarded_for_does_not_escape_the_limit(tmp_path):
    from fastapi.testclient import TestClient

    from app.main import create_app

    app = create_app(f"sqlite+aiosqlite:///{tmp_path.as_posix()}/p.db", SECRET, [ORIGIN], trust_proxy=True)
    with TestClient(app) as c:
        signup(c)
        for i in range(10):
            # The client controls the left part; the proxy appends the address it saw.
            c.post(
                "/api/auth/login",
                json={"email": "sara@example.com", "password": "nope-nope"},
                headers={"X-Forwarded-For": f"10.0.0.{i}, 203.0.113.7"},
            )
        res = c.post(
            "/api/auth/login",
            json={"email": "sara@example.com", "password": "long-enough"},
            headers={"X-Forwarded-For": "10.9.9.9, 203.0.113.7"},
        )
        assert res.status_code == 429


def test_forwarded_for_is_ignored_without_a_proxy(client):
    signup(client)
    for i in range(10):
        client.post(
            "/api/auth/login",
            json={"email": "sara@example.com", "password": "nope-nope"},
            headers={"X-Forwarded-For": f"10.0.0.{i}"},
        )
    res = client.post(
        "/api/auth/login",
        json={"email": "sara@example.com", "password": "long-enough"},
        headers={"X-Forwarded-For": "10.9.9.9"},
    )
    assert res.status_code == 429


def test_rate_limiter_forgets_quiet_keys():
    from app.auth import RateLimiter

    limiter = RateLimiter(10, 0.0)
    for i in range(5000):
        limiter.allow(f"ip{i}")
    assert len(limiter.calls) < 5000


def test_signup_is_rate_limited_per_address(client):
    codes = [signup(client, email=f"u{i}@example.com").status_code for i in range(6)]
    assert codes[:5] == [201] * 5
    assert codes[5] == 429
    assert codes and signup(client, email="late@example.com").json()["detail"] == "too_many_attempts"


def test_api_docs_are_not_served(client):
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_behind_cloudflare_the_limit_follows_the_connecting_address(tmp_path):
    """On Render the last X-Forwarded-For entry changes with every request (Cloudflare's own
    servers), so the limit keys on CF-Connecting-IP, which Cloudflare sets and overwrites."""
    from fastapi.testclient import TestClient

    from app.main import create_app

    app = create_app(f"sqlite+aiosqlite:///{tmp_path.as_posix()}/cf.db", SECRET, [ORIGIN], trust_proxy=True)
    with TestClient(app) as c:
        signup(c)
        for i in range(10):
            c.post(
                "/api/auth/login",
                json={"email": "sara@example.com", "password": "nope-nope"},
                headers={"CF-Connecting-IP": "102.0.0.1", "X-Forwarded-For": f"10.0.0.{i}, 172.70.0.{i}"},
            )
        res = c.post(
            "/api/auth/login",
            json={"email": "sara@example.com", "password": "long-enough"},
            headers={"CF-Connecting-IP": "102.0.0.1", "X-Forwarded-For": "10.9.9.9, 172.70.9.9"},
        )
        assert res.status_code == 429
        # Another player is not caught by the first one's limit.
        other = c.post(
            "/api/auth/login",
            json={"email": "sara@example.com", "password": "long-enough"},
            headers={"CF-Connecting-IP": "102.0.0.2", "X-Forwarded-For": "172.70.9.9"},
        )
        assert other.status_code == 200


def test_connecting_address_header_is_ignored_without_a_proxy(client):
    signup(client)
    for i in range(10):
        client.post(
            "/api/auth/login",
            json={"email": "sara@example.com", "password": "nope-nope"},
            headers={"CF-Connecting-IP": f"102.0.0.{i}"},
        )
    res = client.post(
        "/api/auth/login",
        json={"email": "sara@example.com", "password": "long-enough"},
        headers={"CF-Connecting-IP": "102.9.9.9"},
    )
    assert res.status_code == 429
