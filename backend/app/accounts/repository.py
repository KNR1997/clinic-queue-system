from datetime import datetime

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.db.models import PasswordReset, Patient, Role, User, UserSession
from app.errors import ConflictError


class AccountRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def save(self, record: User | Patient) -> None:
        """Write a new or changed account, along with its linked records."""
        self.session.add(record)
        try:
            self.session.flush()
        except IntegrityError as error:
            # The unique constraint also catches two requests at the same moment,
            # which checking for the email beforehand would miss.
            if error.orig.diag.constraint_name == "uq_users_email":
                raise ConflictError("This email is already registered") from error
            raise

    def user_by_email(self, email: str) -> User | None:
        return self.session.scalar(select(User).where(User.email == email))

    def staff(self) -> list[User]:
        """Everyone with an account who is not a patient, including inactive staff."""
        return list(
            self.session.scalars(
                select(User)
                .options(joinedload(User.doctor))
                .where(User.role != Role.PATIENT)
                .order_by(User.name, User.user_id)
            )
        )

    def staff_member(self, user_id: int) -> User | None:
        return self.session.scalar(
            select(User).where(User.user_id == user_id, User.role != Role.PATIENT)
        )

    def user_by_session(self, token_hash: str, now: datetime) -> User | None:
        """Find an active user from a session that has not expired."""
        return self.session.scalar(
            select(User)
            .join(UserSession)
            .where(
                UserSession.token_hash == token_hash,
                UserSession.expires_at > now,
                User.active,
            )
        )

    def add_session(self, user_session: UserSession) -> None:
        self.session.add(user_session)

    def delete_session(self, token_hash: str) -> None:
        self.session.execute(
            delete(UserSession).where(UserSession.token_hash == token_hash)
        )

    def delete_all_sessions(self, user_id: int) -> None:
        self.session.execute(delete(UserSession).where(UserSession.user_id == user_id))

    def delete_expired_sessions(self, user_id: int, now: datetime) -> None:
        self.session.execute(
            delete(UserSession).where(
                UserSession.user_id == user_id, UserSession.expires_at <= now
            )
        )

    def add_password_reset(self, reset: PasswordReset) -> None:
        self.session.add(reset)

    def use_password_reset(self, token_hash: str, now: datetime) -> User | None:
        """Delete the reset and return its user, or None if it is not valid.

        Finding and deleting in one statement means that if two requests use the
        same link together, only one of them gets the user.
        """
        user_id = self.session.scalar(
            delete(PasswordReset)
            .where(
                PasswordReset.token_hash == token_hash, PasswordReset.expires_at > now
            )
            .returning(PasswordReset.user_id)
        )
        return self.session.get(User, user_id) if user_id else None

    def delete_password_resets(self, user_id: int) -> None:
        self.session.execute(
            delete(PasswordReset).where(PasswordReset.user_id == user_id)
        )
