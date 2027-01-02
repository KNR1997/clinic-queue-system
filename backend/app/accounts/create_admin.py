"""Create an admin from the command line.

Only an admin can add staff through the API, so the first one is created here:

    uv run python -m app.accounts.create_admin
"""

import sys
from getpass import getpass

from pydantic import ValidationError

from app.accounts.schemas import NewStaffMember
from app.accounts.service import AccountService
from app.db.models import Role
from app.db.session import SessionLocal
from app.errors import AppError


def main() -> None:
    name = input("Name: ")
    email = input("Email: ")
    password = getpass("Password (at least 8 characters, hidden as you type): ")
    if getpass("Repeat the password: ") != password:
        sys.exit("The passwords do not match.")

    try:
        details = NewStaffMember(
            name=name, email=email, password=password, role=Role.ADMIN
        )
        with SessionLocal() as session:
            AccountService(session).add_staff(details)
    except ValidationError as error:
        # Printing the error itself would show the password.
        sys.exit("\n".join(f"{e['loc'][0]}: {e['msg']}" for e in error.errors()))
    except AppError as error:
        sys.exit(str(error))
    print("Admin created. You can now sign in.")


if __name__ == "__main__":
    main()
