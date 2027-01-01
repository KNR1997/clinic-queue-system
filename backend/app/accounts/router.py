from fastapi import APIRouter, Response

from app.accounts.auth import SESSION_COOKIE, AdminUser, CurrentUser, SessionToken
from app.accounts.schemas import (
    NewStaffMember,
    PatientRegistration,
    RegisteredPatient,
    SignedInUser,
    SignIn,
    StaffChanges,
    StaffMember,
)
from app.accounts.service import SESSION_LENGTH, AccountService
from app.config import settings
from app.db.session import SessionDep

router = APIRouter(tags=["Accounts"])


@router.post("/patients", status_code=201)
def register_patient(
    details: PatientRegistration, session: SessionDep
) -> RegisteredPatient:
    """Register a patient. Anyone can call this."""
    patient = AccountService(session).register_patient(details)
    return RegisteredPatient(patient_id=patient.patient_id)


@router.post("/sessions")
def sign_in(details: SignIn, response: Response, session: SessionDep) -> SignedInUser:
    """Sign in and set the session cookie."""
    user, token = AccountService(session).sign_in(details.email, details.password)
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(SESSION_LENGTH.total_seconds()),
        path="/api",
        secure=settings.cookie_secure,
        httponly=True,  # JavaScript cannot read it.
        samesite="lax",  # Other sites cannot use it to send actions.
    )
    return SignedInUser.model_validate(user)


@router.get("/sessions/current")
def who_am_i(user: CurrentUser) -> SignedInUser:
    """Return the signed-in user's role and doctor ID, such as after a page refresh."""
    return SignedInUser.model_validate(user)


@router.delete("/sessions/current", status_code=204)
def sign_out(
    user: CurrentUser, token: SessionToken, response: Response, session: SessionDep
) -> None:
    """End this session. The user stays signed in on other devices."""
    AccountService(session).sign_out(token)
    response.delete_cookie(
        SESSION_COOKIE,
        path="/api",
        secure=settings.cookie_secure,
        httponly=True,
        samesite="lax",
    )


@router.get("/staff")
def list_staff(admin: AdminUser, session: SessionDep) -> list[StaffMember]:
    """List staff accounts. Admins only."""
    staff = AccountService(session).list_staff()
    return [StaffMember.model_validate(user) for user in staff]


@router.post("/staff", status_code=201)
def add_staff(
    details: NewStaffMember, admin: AdminUser, session: SessionDep
) -> StaffMember:
    """Add a receptionist, doctor or admin. Admins only."""
    return StaffMember.model_validate(AccountService(session).add_staff(details))


@router.patch("/staff/{user_id}")
def edit_staff(
    user_id: int, details: StaffChanges, admin: AdminUser, session: SessionDep
) -> StaffMember:
    """Edit a staff account, or deactivate it with `active: false`. Admins only."""
    user = AccountService(session).edit_staff(admin, user_id, details)
    return StaffMember.model_validate(user)
