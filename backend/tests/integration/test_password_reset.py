import re
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import update

from app.accounts import emails
from app.accounts.service import AccountService
from app.db.models import PasswordReset, User

EMAIL = "nimali@example.com"
OLD, NEW = "correct horse", "battery staple"


@pytest.fixture(autouse=True)
def outbox(monkeypatch):
    """Collect emails instead of sending them."""
    sent = []
    monkeypatch.setattr(emails, "send_mail", lambda **mail: sent.append(mail))
    return sent


@pytest.fixture(autouse=True)
def registered_patient(client):
    client.post(
        "/api/patients", json={"name": "Nimali", "email": EMAIL, "password": OLD}
    )


@pytest.fixture
def request_token(client, outbox):
    """Ask for a reset and read the token from the email."""

    def request() -> str:
        client.post("/api/password-resets", json={"email": EMAIL})
        return re.search(r"/reset-password#token=(\S+)", outbox[-1]["body"])[1]

    return request


def confirm(client, token: str, password: str = NEW):
    return client.post(
        "/api/password-resets/confirm",
        json={"reset_token": token, "new_password": password},
    )


def sign_in(client, password: str) -> int:
    return client.post(
        "/api/sessions", json={"email": EMAIL, "password": password}
    ).status_code


def test_the_emailed_link_changes_the_password(client, outbox, request_token):
    token = request_token()

    assert outbox[0]["to"] == EMAIL
    assert confirm(client, token).status_code == 200
    assert sign_in(client, OLD) == 401
    assert sign_in(client, NEW) == 200


def test_the_reply_does_not_reveal_who_has_an_account(client, outbox):
    known = client.post("/api/password-resets", json={"email": EMAIL})
    unknown = client.post("/api/password-resets", json={"email": "no@example.com"})

    assert (known.status_code, known.json()) == (unknown.status_code, unknown.json())
    assert [mail["to"] for mail in outbox] == [EMAIL]


def test_inactive_accounts_get_no_email(client, session, outbox):
    session.execute(update(User).values(active=False))
    session.commit()

    client.post("/api/password-resets", json={"email": EMAIL})

    assert outbox == []


def test_a_link_works_only_once(client, request_token):
    token = request_token()
    confirm(client, token)

    again = confirm(client, token, "another password")

    assert again.status_code == 400
    assert again.json() == {"detail": "This reset link is invalid or has expired"}
    assert sign_in(client, NEW) == 200


def test_an_expired_link_does_not_work(client, session, request_token):
    token = request_token()
    a_minute_ago = datetime.now(UTC) - timedelta(minutes=1)
    session.execute(update(PasswordReset).values(expires_at=a_minute_ago))
    session.commit()

    assert confirm(client, token).status_code == 400
    assert sign_in(client, OLD) == 200


def test_only_the_newest_link_works(client, request_token):
    first, second = request_token(), request_token()

    assert confirm(client, first).status_code == 400
    assert confirm(client, second).status_code == 200


def test_a_rejected_password_does_not_use_up_the_link(client, request_token):
    token = request_token()

    assert confirm(client, token, "short").status_code == 400
    assert confirm(client, token).status_code == 200


def test_resetting_signs_out_every_device(client, request_token):
    sign_in(client, OLD)
    assert client.get("/api/sessions/current").status_code == 200

    confirm(client, request_token())

    assert client.get("/api/sessions/current").status_code == 401


def test_the_database_does_not_hold_the_token(session, request_token):
    token = request_token()

    assert session.query(PasswordReset).one().token_hash != token


def test_deactivating_staff_cancels_their_link(client, session, sign_in_as):
    sign_in_as("Admin")
    member = client.post(
        "/api/staff",
        json={
            "name": "Ruwan",
            "email": "ruwan@example.com",
            "password": OLD,
            "role": "Receptionist",
        },
    ).json()
    token = AccountService(session).request_password_reset("ruwan@example.com")

    client.patch(f"/api/staff/{member['user_id']}", json={"active": False})

    assert confirm(client, token).status_code == 400
