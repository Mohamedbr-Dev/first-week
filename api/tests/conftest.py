import pytest
from fastapi.testclient import TestClient

from app.main import create_app

SECRET = "test-secret-that-is-long-enough-32b"
ORIGIN = "http://localhost:5173"


@pytest.fixture
def client(tmp_path):
    app = create_app(f"sqlite+aiosqlite:///{tmp_path.as_posix()}/t.db", SECRET, [ORIGIN])
    with TestClient(app) as c:
        yield c


def signup(client, email="sara@example.com", name="Sara", password="long-enough"):
    return client.post("/api/auth/signup", json={"email": email, "name": name, "password": password})


def auth(token):
    return {"Authorization": f"Bearer {token}"}
