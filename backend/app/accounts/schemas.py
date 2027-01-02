from typing import Annotated, Literal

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
Room = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)
]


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


class PasswordResetRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Email


class NewPassword(BaseModel):
    model_config = ConfigDict(extra="forbid")

    reset_token: Annotated[str, Field(max_length=128)]
    new_password: Password


class Message(BaseModel):
    message: str


class NewStaffMember(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Name
    email: Email
    password: Password
    role: Literal[Role.RECEPTIONIST, Role.DOCTOR, Role.ADMIN]
    # Required for doctors and not allowed for anyone else. The service checks this.
    room: Room | None = None
    slot_minutes: Annotated[int, Field(gt=0, le=480)] | None = None


class StaffChanges(BaseModel):
    """Only the fields that were sent are changed.

    The None defaults mean "not sent". Sending null is rejected.
    """

    model_config = ConfigDict(extra="forbid")

    name: Name = None
    email: Email = None
    role: Literal[Role.RECEPTIONIST, Role.DOCTOR, Role.ADMIN] = None
    active: bool = None
    room: Room = None


class StaffMember(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    name: str
    email: str
    role: Role
    active: bool
    doctor_id: int | None
    room: str | None


class SignedInUser(BaseModel):
    """What the React app needs to greet the user and choose a dashboard."""

    model_config = ConfigDict(from_attributes=True)

    name: str
    role: Role
    doctor_id: int | None
