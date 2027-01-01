from fastapi import APIRouter

from app.accounts.schemas import PatientRegistration, RegisteredPatient
from app.accounts.service import AccountService
from app.db.session import SessionDep

router = APIRouter(tags=["Accounts"])


@router.post("/patients", status_code=201)
def register_patient(
    details: PatientRegistration, session: SessionDep
) -> RegisteredPatient:
    """Register a patient. Anyone can call this."""
    patient = AccountService(session).register_patient(details)
    return RegisteredPatient(patient_id=patient.patient_id)
