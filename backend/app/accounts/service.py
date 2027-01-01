from sqlalchemy.orm import Session

from app.accounts.passwords import hash_password
from app.accounts.repository import AccountRepository
from app.accounts.schemas import PatientRegistration
from app.db.models import Patient, Role, User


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
