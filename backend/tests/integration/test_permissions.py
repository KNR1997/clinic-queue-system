import pytest

from app.accounts.auth import require_role
from app.db.models import Role, User
from app.errors import NotAllowedError
from app.main import app

# Anyone may call these. Every other endpoint must require a sign-in.
PUBLIC = {
    ("GET", "/api/health"),
    ("POST", "/api/patients"),
    ("POST", "/api/sessions"),
    ("POST", "/api/password-resets"),
    ("POST", "/api/password-resets/confirm"),
}


def test_every_endpoint_needs_a_sign_in_unless_listed_as_public(client):
    """Fails when someone adds an endpoint and forgets to protect it."""
    endpoints = {
        (method.upper(), path)
        for path, methods in app.openapi()["paths"].items()
        for method in methods
    }
    assert PUBLIC <= endpoints

    unprotected = {
        (method, path)
        for method, path in endpoints - PUBLIC
        if client.request(method, path.replace("{", "").replace("}", "")).status_code
        != 401
    }
    assert unprotected == set()


@pytest.mark.parametrize("role", [Role.PATIENT, Role.RECEPTIONIST, Role.DOCTOR])
@pytest.mark.parametrize(
    ("method", "path"),
    [("GET", "/api/staff"), ("POST", "/api/staff"), ("PATCH", "/api/staff/1")],
)
def test_only_admins_can_manage_staff(client, sign_in_as, role, method, path):
    sign_in_as(role)

    response = client.request(method, path)

    assert response.status_code == 403
    assert response.json() == {"detail": "Your role does not allow this action"}


def test_admins_see_staff_but_not_patients(client, sign_in_as):
    sign_in_as(Role.PATIENT)
    sign_in_as(Role.DOCTOR)
    sign_in_as(Role.ADMIN)

    response = client.get("/api/staff")

    assert response.status_code == 200
    assert [member["role"] for member in response.json()] == ["Admin", "Doctor"]
    assert set(response.json()[0]) == {
        "user_id",
        "name",
        "email",
        "role",
        "active",
        "doctor_id",
        "room",
    }


def test_a_changed_role_applies_to_the_next_request(client, session, sign_in_as):
    sign_in_as(Role.ADMIN)
    assert client.get("/api/staff").status_code == 200

    session.query(User).update({"role": Role.RECEPTIONIST})
    session.commit()

    assert client.get("/api/staff").status_code == 403


def test_a_check_can_allow_several_roles():
    check = require_role(Role.RECEPTIONIST, Role.DOCTOR)
    doctor = User(role=Role.DOCTOR)

    assert check(doctor) is doctor
    with pytest.raises(NotAllowedError):
        check(User(role=Role.PATIENT))
