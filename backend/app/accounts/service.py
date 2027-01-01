import hashlib
import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.accounts.passwords import hash_password, password_matches
from app.accounts.repository import AccountRepository
from app.accounts.schemas import PatientRegistration
from app.db.models import Patient, Role, User, UserSession
from app.errors import NotSignedInError

# Long enough for a full working day.
SESSION_LENGTH = timedelta(hours=12)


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
        self.accounts.add_patient(patient)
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

    def user_for_token(self, token: str) -> User | None:
        return self.accounts.user_by_session(hash_token(token), datetime.now(UTC))

    def sign_out(self, token: str) -> None:
        self.accounts.delete_session(hash_token(token))
        self.session.commit()
