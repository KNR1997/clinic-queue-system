from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import func, select, update

from app.accounts.auth import SESSION_COOKIE
from app.db.models import User, UserSession

EMAIL = "nimali@example.com"
PASSWORD = "correct horse"
CREDENTIALS = {"email": EMAIL, "password": PASSWORD}


@pytest.fixture(autouse=True)
def registered_patient(client):
    client.post("/api/patients", json={"name": "Nimali Perera", **CREDENTIALS})


def test_signing_in_is_remembered_on_later_requests(client):
    signed_in = client.post("/api/sessions", json=CREDENTIALS)
    later = client.get("/api/sessions/current")

    patient = {"name": "Nimali Perera", "role": "Patient", "doctor_id": None}
    assert (signed_in.status_code, signed_in.json()) == (200, patient)
    assert (later.status_code, later.json()) == (200, patient)


def test_email_case_does_not_matter(client):
    response = client.post(
        "/api/sessions", json=CREDENTIALS | {"email": "Nimali@Example.com"}
    )

    assert response.status_code == 200


def test_the_cookie_is_protected(client):
    cookie = client.post("/api/sessions", json=CREDENTIALS).headers["set-cookie"]

    assert "HttpOnly" in cookie
    assert "Secure" in cookie
    assert "SameSite=lax" in cookie


def test_the_database_does_not_hold_the_token(client, session):
    client.post("/api/sessions", json=CREDENTIALS)

    stored = session.scalar(select(UserSession.token_hash))
    assert stored != client.cookies[SESSION_COOKIE]


def test_every_failed_sign_in_looks_the_same(client, session):
    wrong_password = client.post(
        "/api/sessions", json=CREDENTIALS | {"password": "wrong"}
    )
    unknown_email = client.post(
        "/api/sessions", json=CREDENTIALS | {"email": "nobody@example.com"}
    )
    session.execute(update(User).values(active=False))
    session.commit()
    inactive = client.post("/api/sessions", json=CREDENTIALS)

    for response in (wrong_password, unknown_email, inactive):
        assert response.status_code == 401
        assert response.json() == {"detail": "Incorrect email or password"}
        assert "set-cookie" not in response.headers


def test_requests_without_a_valid_session_are_rejected(client):
    assert client.get("/api/sessions/current").status_code == 401
    assert client.delete("/api/sessions/current").status_code == 401

    client.cookies.set(SESSION_COOKIE, "made-up-token")
    assert client.get("/api/sessions/current").status_code == 401


def test_signing_out_ends_the_session_on_the_server(client):
    client.post("/api/sessions", json=CREDENTIALS)
    token = client.cookies[SESSION_COOKIE]

    assert client.delete("/api/sessions/current").status_code == 204
    assert SESSION_COOKIE not in client.cookies

    # A copy of the old cookie must not work either.
    client.cookies.set(SESSION_COOKIE, token)
    assert client.get("/api/sessions/current").status_code == 401


def test_signing_out_leaves_other_devices_signed_in(client):
    client.post("/api/sessions", json=CREDENTIALS)
    phone = client.cookies[SESSION_COOKIE]
    client.cookies.clear()
    client.post("/api/sessions", json=CREDENTIALS)
    client.delete("/api/sessions/current")

    client.cookies.set(SESSION_COOKIE, phone)
    assert client.get("/api/sessions/current").status_code == 200


def test_a_session_expires_and_is_removed_at_the_next_sign_in(client, session):
    client.post("/api/sessions", json=CREDENTIALS)
    an_hour_ago = datetime.now(UTC) - timedelta(hours=1)
    session.execute(update(UserSession).values(expires_at=an_hour_ago))
    session.commit()

    assert client.get("/api/sessions/current").status_code == 401

    client.post("/api/sessions", json=CREDENTIALS)
    assert session.scalar(select(func.count()).select_from(UserSession)) == 1


def test_deactivating_an_account_ends_its_access_immediately(client, session):
    client.post("/api/sessions", json=CREDENTIALS)
    session.execute(update(User).values(active=False))
    session.commit()

    assert client.get("/api/sessions/current").status_code == 401


def test_another_projects_session_cookie_is_ignored(client):
    client.post("/api/sessions", json=CREDENTIALS)
    client.cookies.set("session", "from-another-project")

    assert client.get("/api/sessions/current").status_code == 200
