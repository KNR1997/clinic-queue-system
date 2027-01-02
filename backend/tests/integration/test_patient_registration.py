from concurrent.futures import ThreadPoolExecutor

import pytest
from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.db.models import Patient, Role, User
from app.db.session import engine
from app.main import app

NIMALI = {
    "name": "Nimali Perera",
    "email": "nimali@example.com",
    "password": "correct horse",
    "phone": "070 000 0000",
}


def test_registering_creates_an_account_and_a_linked_patient(client, session):
    response = client.post("/api/patients", json=NIMALI)

    assert response.status_code == 201
    patient = session.get(Patient, response.json()["patient_id"])
    assert (patient.name, patient.phone) == ("Nimali Perera", "070 000 0000")
    assert patient.user.email == "nimali@example.com"
    assert patient.user.role == Role.PATIENT
    assert patient.user.active


def test_only_a_hash_of_the_password_is_stored(client, session):
    client.post("/api/patients", json=NIMALI)

    stored = session.scalar(select(User.password_hash))
    assert NIMALI["password"] not in stored
    assert PasswordHasher().verify(stored, NIMALI["password"])


def test_phone_is_optional(client, session):
    details = {key: value for key, value in NIMALI.items() if key != "phone"}

    response = client.post("/api/patients", json=details)

    assert response.status_code == 201
    assert session.get(Patient, response.json()["patient_id"]).phone is None


def test_an_email_can_register_only_once_whatever_its_case(client, session):
    client.post("/api/patients", json=NIMALI)

    response = client.post(
        "/api/patients", json=NIMALI | {"email": "Nimali@Example.com"}
    )

    assert response.status_code == 409
    assert response.json() == {"detail": "This email is already registered"}
    assert session.scalar(select(func.count()).select_from(Patient)) == 1


@pytest.mark.parametrize(
    ("change", "field"),
    [
        ({"name": "   "}, "name"),
        ({"email": "not-an-email"}, "email"),
        ({"password": "short"}, "password"),
        ({"phone": ""}, "phone"),
        ({"role": "Admin"}, "role"),
    ],
)
def test_invalid_details_are_rejected(client, session, change, field):
    response = client.post("/api/patients", json=NIMALI | change)

    assert response.status_code == 400
    assert [error["field"] for error in response.json()["errors"]] == [field]
    assert session.scalar(select(func.count()).select_from(User)) == 0


def test_errors_never_repeat_the_password(client):
    response = client.post("/api/patients", json=NIMALI | {"password": "hunter2"})

    assert response.status_code == 400
    assert "hunter2" not in response.text


def test_two_sign_ups_at_the_same_moment_create_one_account():
    # Real connections are needed here, so this test cleans up after itself.
    details = NIMALI | {"email": "same.moment@example.com"}
    client = TestClient(app)
    try:
        with ThreadPoolExecutor(2) as pool:
            responses = pool.map(
                lambda _: client.post("/api/patients", json=details), range(2)
            )
            assert sorted(r.status_code for r in responses) == [201, 409]
    finally:
        with Session(engine) as session:
            session.execute(delete(Patient))
            session.execute(delete(User))
            session.commit()
