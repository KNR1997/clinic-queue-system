from contextlib import nullcontext

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select

from app.accounts import create_admin
from app.db.models import Doctor, Role, User
from app.main import app

RECEPTIONIST = {
    "name": "Ruwan Fernando",
    "email": "ruwan@example.com",
    "password": "correct horse",
    "role": "Receptionist",
}
DOCTOR = {
    "name": "Dr Silva",
    "email": "silva@example.com",
    "password": "correct horse",
    "role": "Doctor",
    "room": "3",
    "slot_minutes": 15,
}


@pytest.fixture(autouse=True)
def admin_id(sign_in_as):
    return sign_in_as(Role.ADMIN)


@pytest.fixture
def add(client):
    """Add a staff member through the API and return their details."""

    def add_staff(details: dict) -> dict:
        response = client.post("/api/staff", json=details)
        assert response.status_code == 201
        return response.json()

    return add_staff


def sign_in(details: dict) -> tuple[TestClient, int]:
    """Sign in from a separate browser, leaving the admin signed in."""
    browser = TestClient(app, base_url="https://testserver")
    credentials = {"email": details["email"], "password": details["password"]}
    return browser, browser.post("/api/sessions", json=credentials).status_code


# Adding staff


def test_a_new_receptionist_can_sign_in(add):
    member = add(RECEPTIONIST)

    assert member["role"] == "Receptionist"
    assert (member["doctor_id"], member["room"]) == (None, None)
    assert sign_in(RECEPTIONIST)[1] == 200


def test_a_new_doctor_gets_a_room_and_slot_length(add, session):
    member = add(DOCTOR)

    doctor = session.get(Doctor, member["doctor_id"])
    assert (doctor.room, doctor.slot_minutes) == ("3", 15)


def test_a_doctor_is_told_their_doctor_id_at_sign_in(add):
    member = add(DOCTOR)
    browser, _ = sign_in(DOCTOR)

    assert browser.get("/api/sessions/current").json() == {
        "name": "Dr Silva",
        "role": "Doctor",
        "doctor_id": member["doctor_id"],
    }


@pytest.mark.parametrize(
    "details",
    [
        DOCTOR | {"room": None},
        DOCTOR | {"slot_minutes": None},
        DOCTOR | {"slot_minutes": 0},
        RECEPTIONIST | {"room": "3"},
        RECEPTIONIST | {"role": "Patient"},
        RECEPTIONIST | {"role": "Manager"},
    ],
)
def test_invalid_staff_are_rejected(client, session, details):
    assert client.post("/api/staff", json=details).status_code == 400
    assert session.scalar(select(func.count()).select_from(User)) == 1  # The admin


def test_staff_cannot_share_an_email(client, add):
    add(RECEPTIONIST)

    response = client.post("/api/staff", json=DOCTOR | {"email": "Ruwan@example.com"})

    assert response.status_code == 409


# Editing staff


def test_only_the_sent_fields_change(client, add):
    before = add(DOCTOR)

    response = client.patch(f"/api/staff/{before['user_id']}", json={"room": "5"})

    assert response.status_code == 200
    assert response.json() == before | {"room": "5"}


def test_a_receptionist_can_become_an_admin(client, add):
    member = add(RECEPTIONIST)
    browser, _ = sign_in(RECEPTIONIST)
    assert browser.get("/api/staff").status_code == 403

    client.patch(f"/api/staff/{member['user_id']}", json={"role": "Admin"})

    assert browser.get("/api/staff").status_code == 200


@pytest.mark.parametrize(
    ("details", "role"), [(DOCTOR, "Receptionist"), (RECEPTIONIST, "Doctor")]
)
def test_a_role_cannot_change_to_or_from_doctor(client, add, details, role):
    member = add(details)

    response = client.patch(f"/api/staff/{member['user_id']}", json={"role": role})

    assert response.status_code == 409


@pytest.mark.parametrize("change", [{"name": None}, {"room": "3"}, {"salary": 1}])
def test_invalid_changes_are_rejected(client, add, change):
    member = add(RECEPTIONIST)

    response = client.patch(f"/api/staff/{member['user_id']}", json=change)

    assert response.status_code == 400


def test_an_edit_cannot_take_someone_elses_email(client, add):
    add(RECEPTIONIST)
    doctor = add(DOCTOR)

    response = client.patch(
        f"/api/staff/{doctor['user_id']}", json={"email": RECEPTIONIST["email"]}
    )

    assert response.status_code == 409


def test_patients_and_unknown_users_cannot_be_edited_as_staff(client, session):
    client.post(
        "/api/patients",
        json={"name": "Nimali", "email": "n@example.com", "password": "correct horse"},
    )
    patient = session.scalar(select(User.user_id).where(User.role == Role.PATIENT))

    for user_id in (patient, 999_999):
        response = client.patch(f"/api/staff/{user_id}", json={"role": "Admin"})
        assert response.status_code == 404


# Deactivating staff


def test_deactivating_ends_access_and_old_sessions_stay_ended(client, add):
    member = add(RECEPTIONIST)
    browser, _ = sign_in(RECEPTIONIST)
    path = f"/api/staff/{member['user_id']}"

    assert client.patch(path, json={"active": False}).json()["active"] is False
    assert browser.get("/api/sessions/current").status_code == 401
    assert sign_in(RECEPTIONIST)[1] == 401

    client.patch(path, json={"active": True})
    assert browser.get("/api/sessions/current").status_code == 401
    assert sign_in(RECEPTIONIST)[1] == 200


@pytest.mark.parametrize("change", [{"active": False}, {"role": "Receptionist"}])
def test_admins_cannot_remove_their_own_access(client, admin_id, change):
    response = client.patch(f"/api/staff/{admin_id}", json=change)

    assert response.status_code == 409
    assert client.get("/api/staff").status_code == 200


# Creating the first admin


@pytest.fixture
def run_create_admin(monkeypatch, session):
    """Run the command with typed answers instead of a keyboard."""

    def run(email: str, *passwords: str) -> None:
        answers, hidden = iter(["First Admin", email]), iter(passwords)
        monkeypatch.setattr("builtins.input", lambda _: next(answers))
        monkeypatch.setattr(create_admin, "getpass", lambda _: next(hidden))
        monkeypatch.setattr(create_admin, "SessionLocal", lambda: nullcontext(session))
        create_admin.main()

    return run


def test_the_command_creates_an_admin_who_can_sign_in(run_create_admin):
    run_create_admin("first@example.com", "correct horse", "correct horse")

    browser, status = sign_in(
        {"email": "first@example.com", "password": "correct horse"}
    )
    assert status == 200
    assert browser.get("/api/staff").status_code == 200


@pytest.mark.parametrize(
    ("email", "passwords", "message"),
    [
        ("first@example.com", ("correct horse", "wrong horse"), "do not match"),
        ("first@example.com", ("hunter2", "hunter2"), "at least 8 characters"),
        ("admin@example.com", ("correct horse",) * 2, "already registered"),
    ],
)
def test_the_command_explains_problems(run_create_admin, email, passwords, message):
    with pytest.raises(SystemExit, match=message) as error:
        run_create_admin(email, *passwords)

    assert "hunter2" not in str(error.value)
