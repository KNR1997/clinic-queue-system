import hashlib
import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.accounts.passwords import hash_password, password_matches
from app.accounts.repository import AccountRepository
from app.accounts.schemas import NewStaffMember, PatientRegistration, StaffChanges
from app.db.models import Doctor, PasswordReset, Patient, Role, User, UserSession
from app.errors import (
    ConflictError,
    InvalidInputError,
    NotFoundError,
    NotSignedInError,
)

# Long enough for a full working day.
SESSION_LENGTH = timedelta(hours=12)
RESET_LENGTH = timedelta(minutes=30)


def hash_token(token: str) -> str:
    """Hash a random token. It is too long to guess, so a fast hash is enough."""
    return hashlib.sha256(token.encode()).hexdigest()


class AccountService:
    def __init__(self, session: Session) -> None:
        self.session = session
        self.accounts = AccountRepository(session)

    def register_patient(self, details: PatientRegistration) -> Patient:
        """Create the account and patient record together, or neither."""
        user = User(
            name=details.name,
            email=details.email,
            password_hash=hash_password(details.password),
            role=Role.PATIENT,
        )
        patient = Patient(user=user, name=details.name, phone=details.phone)
        self.accounts.save(patient)
        self.session.commit()
        return patient

    def sign_in(self, email: str, password: str) -> tuple[User, str]:
        """Check the password and start a session. Return the user and token."""
        user = self.accounts.user_by_email(email)
        matches = password_matches(user.password_hash if user else None, password)
        if user is None or not matches or not user.active:
            # One message for every cause, so it does not reveal who has an account.
            raise NotSignedInError("Incorrect email or password")

        now = datetime.now(UTC)
        token = secrets.token_urlsafe(32)
        self.accounts.delete_expired_sessions(user.user_id, now)
        self.accounts.add_session(
            UserSession(
                token_hash=hash_token(token),
                user_id=user.user_id,
                expires_at=now + SESSION_LENGTH,
            )
        )
        self.session.commit()
        return user, token

    def list_staff(self) -> list[User]:
        return self.accounts.staff()

    def add_staff(self, details: NewStaffMember) -> User:
        """Create a staff account. A doctor also gets a room and slot length."""
        user = User(
            name=details.name,
            email=details.email,
            password_hash=hash_password(details.password),
            role=details.role,
        )
        if details.role == Role.DOCTOR:
            if details.room is None or details.slot_minutes is None:
                raise InvalidInputError("A doctor needs a room and slot_minutes")
            user.doctor = Doctor(room=details.room, slot_minutes=details.slot_minutes)
        elif details.room is not None or details.slot_minutes is not None:
            raise InvalidInputError("Only doctors have a room and slot_minutes")
        self.accounts.save(user)
        self.session.commit()
        return user

    def edit_staff(self, admin: User, user_id: int, details: StaffChanges) -> User:
        """Change the fields that were sent, including deactivating the account."""
        user = self.accounts.staff_member(user_id)
        if user is None:
            raise NotFoundError("Staff member not found")
        changes = details.model_dump(exclude_unset=True)
        role = changes.get("role", user.role)
        active = changes.get("active", user.active)

        # Otherwise the clinic could be left with nobody able to manage staff.
        if user is admin and (role != Role.ADMIN or not active):
            raise ConflictError("You cannot remove your own admin access")
        # A doctor's bookings and queue depend on their doctor record.
        if role != user.role and Role.DOCTOR in (role, user.role):
            raise ConflictError("A role cannot be changed to or from Doctor")

        if "room" in changes:
            if user.doctor is None:
                raise InvalidInputError("Only doctors have a room")
            user.doctor.room = changes.pop("room")
        for field, value in changes.items():
            setattr(user, field, value)
        self.accounts.save(user)
        if not user.active:
            # Otherwise an old session or reset link would work after reactivation.
            self.accounts.delete_all_sessions(user.user_id)
            self.accounts.delete_password_resets(user.user_id)
        self.session.commit()
        return user

    def user_for_token(self, token: str) -> User | None:
        return self.accounts.user_by_session(hash_token(token), datetime.now(UTC))

    def sign_out(self, token: str) -> None:
        self.accounts.delete_session(hash_token(token))
        self.session.commit()

    def request_password_reset(self, email: str) -> str | None:
        """Return a one-time token to email, or None if nobody can use one."""
        user = self.accounts.user_by_email(email)
        if user is None or not user.active:
            return None
        token = secrets.token_urlsafe(32)
        # Only the newest link works.
        self.accounts.delete_password_resets(user.user_id)
        self.accounts.add_password_reset(
            PasswordReset(
                token_hash=hash_token(token),
                user_id=user.user_id,
                expires_at=datetime.now(UTC) + RESET_LENGTH,
            )
        )
        self.session.commit()
        return token

    def reset_password(self, token: str, new_password: str) -> None:
        user = self.accounts.use_password_reset(hash_token(token), datetime.now(UTC))
        if user is None:
            raise InvalidInputError("This reset link is invalid or has expired")
        user.password_hash = hash_password(new_password)
        # Sign out everywhere, in case someone else knew the old password.
        self.accounts.delete_all_sessions(user.user_id)
        self.session.commit()
