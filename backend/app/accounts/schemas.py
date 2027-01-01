from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
)

from app.db.models import Role

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]
Phone = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)
]
# Lower case, so Ann@example.com and ann@example.com count as one account.
Email = Annotated[EmailStr, AfterValidator(str.lower)]
Password = Annotated[str, Field(min_length=8, max_length=128)]


class PatientRegistration(BaseModel):
    # Reject unknown fields, so nobody can send a role and expect it to work.
    model_config = ConfigDict(extra="forbid")

    name: Name
    email: Email
    password: Password
    phone: Phone | None = None


class RegisteredPatient(BaseModel):
    patient_id: int


class SignIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Email
    # No minimum length here. A wrong password is a failed sign-in, not bad input.
    password: Annotated[str, Field(max_length=128)]


class StaffMember(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    name: str
    email: str
    role: Role
    active: bool


class SignedInUser(BaseModel):
    """What the React app needs to choose a dashboard."""

    role: Role
