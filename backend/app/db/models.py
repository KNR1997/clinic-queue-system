from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, Enum, ForeignKey, MetaData
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    """Base class for every table. Alembic reads its metadata."""

    # Predictable constraint names let later migrations change or drop them.
    metadata = MetaData(
        naming_convention={
            "ix": "ix_%(column_0_label)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "pk": "pk_%(table_name)s",
        }
    )


class Role(StrEnum):
    PATIENT = "Patient"
    RECEPTIONIST = "Receptionist"
    DOCTOR = "Doctor"
    ADMIN = "Admin"


class User(Base):
    """A sign-in account. Walk-in patients do not have one."""

    __tablename__ = "users"

    user_id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    password_hash: Mapped[str]
    # Stored as text with a CHECK constraint that allows only the four roles.
    role: Mapped[Role] = mapped_column(
        Enum(
            Role,
            name="role",
            native_enum=False,
            create_constraint=True,
            length=20,
            values_callable=lambda roles: [role.value for role in roles],
        )
    )
    active: Mapped[bool] = mapped_column(default=True)


class UserSession(Base):
    """One signed-in browser. Deleting the row signs that browser out."""

    __tablename__ = "user_sessions"

    # The browser holds the token. We keep only its hash, so a copy of this table
    # cannot be used to sign in as someone else.
    token_hash: Mapped[str] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.user_id"), index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Patient(Base):
    """A person being seen, with or without an account."""

    __tablename__ = "patients"

    patient_id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.user_id"), unique=True
    )
    name: Mapped[str]
    phone: Mapped[str | None]

    user: Mapped[User | None] = relationship()
