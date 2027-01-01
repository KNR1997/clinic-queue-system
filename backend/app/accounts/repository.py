from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models import Patient
from app.errors import ConflictError


class AccountRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def add_patient(self, patient: Patient) -> None:
        """Insert the patient and their linked user."""
        self.session.add(patient)
        try:
            self.session.flush()
        except IntegrityError as error:
            # The unique constraint also catches two sign-ups at the same moment,
            # which checking for the email beforehand would miss.
            if error.orig.diag.constraint_name == "uq_users_email":
                raise ConflictError("This email is already registered") from error
            raise
