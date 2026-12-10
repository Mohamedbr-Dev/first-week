import json

from tests.conftest import auth, signup

WORLD = {"version": 2, "seed": "demo", "week": {"day": 2, "past": []}, "clock": 555}


def token(client, email="sara@example.com"):
    return signup(client, email=email).json()["token"]


def test_no_save_is_404(client):
    res = client.get("/api/save", headers=auth(token(client)))
    assert res.status_code == 404
    assert res.json() == {"detail": "no_save"}


def test_put_then_get_round_trip(client):
    t = token(client)
    put = client.put("/api/save", headers=auth(t), json=WORLD)
    assert put.status_code == 200
    assert put.json()["updated_at"]
    got = client.get("/api/save", headers=auth(t)).json()
    assert got["save"] == WORLD
    assert got["updated_at"] == put.json()["updated_at"]


def test_put_replaces(client):
    t = token(client)
    first = client.put("/api/save", headers=auth(t), json=WORLD).json()["updated_at"]
    client.put("/api/save", headers={**auth(t), "X-Save-Base": first}, json={**WORLD, "clock": 600})
    assert client.get("/api/save", headers=auth(t)).json()["save"]["clock"] == 600


def test_put_too_large_is_413(client):
    t = token(client)
    body = json.dumps({"pad": ""})
    body = json.dumps({"pad": "x" * (262145 - len(body))})
    assert len(body.encode()) == 262145
    res = client.put("/api/save", headers={**auth(t), "Content-Type": "application/json"}, content=body)
    assert res.status_code == 413
    assert res.json() == {"detail": "too_large"}


def test_put_at_the_limit_is_ok(client):
    t = token(client)
    body = json.dumps({"pad": ""})
    body = json.dumps({"pad": "x" * (262144 - len(body))})
    res = client.put("/api/save", headers={**auth(t), "Content-Type": "application/json"}, content=body)
    assert res.status_code == 200


def test_put_array_or_broken_json_is_422(client):
    t = token(client)
    assert client.put("/api/save", headers=auth(t), json=[1, 2]).status_code == 422
    res = client.put("/api/save", headers={**auth(t), "Content-Type": "application/json"}, content="{nope")
    assert res.status_code == 422


def test_save_needs_token(client):
    assert client.get("/api/save").status_code == 401
    assert client.put("/api/save", json=WORLD).status_code == 401


def test_users_do_not_see_each_others_save(client):
    sara = token(client)
    omar = token(client, email="omar@example.com")
    client.put("/api/save", headers=auth(sara), json=WORLD)
    assert client.get("/api/save", headers=auth(omar)).status_code == 404


def put(client, t, world, base=None):
    headers = auth(t)
    if base is not None:
        headers["X-Save-Base"] = base
    return client.put("/api/save", headers=headers, json=world)


def test_first_save_needs_no_base(client):
    assert put(client, token(client), WORLD).status_code == 200


def test_save_based_on_the_latest_is_accepted(client):
    t = token(client)
    first = put(client, t, WORLD).json()["updated_at"]
    second = put(client, t, {**WORLD, "clock": 600}, base=first)
    assert second.status_code == 200
    assert put(client, t, {**WORLD, "clock": 700}, base=second.json()["updated_at"]).status_code == 200


def test_save_based_on_an_old_version_is_409(client):
    t = token(client)
    first = put(client, t, WORLD).json()["updated_at"]
    put(client, t, {**WORLD, "clock": 600}, base=first)  # another device moves on
    stale = put(client, t, {**WORLD, "clock": 555}, base=first)
    assert stale.status_code == 409
    assert stale.json() == {"detail": "conflict"}
    assert client.get("/api/save", headers=auth(t)).json()["save"]["clock"] == 600


def test_overwriting_without_a_base_is_409(client):
    t = token(client)
    put(client, t, WORLD)
    assert put(client, t, {**WORLD, "clock": 1}).status_code == 409

