"""Find out who sent a request and whether their role allows it.

Every feature protects its endpoints with CurrentUser or a role from this file.
"""

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends
from fastapi.security import APIKeyCookie

from app.accounts.service import AccountService
from app.db.models import Role, User
from app.db.session import SessionDep
from app.errors import NotAllowedError, NotSignedInError

# Not just "session", because every project on localhost shares the same cookies.
SESSION_COOKIE = "clinic_session"

SessionToken = Annotated[
    str | None, Depends(APIKeyCookie(name=SESSION_COOKIE, auto_error=False))
]


def current_user(session: SessionDep, token: SessionToken) -> User:
    user = AccountService(session).user_for_token(token) if token else None
    if user is None:
        raise NotSignedInError("Sign in to continue")
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_role(*allowed: Role) -> Callable[[User], User]:
    """Build a check that lets only these roles through."""

    def check_role(user: CurrentUser) -> User:
        if user.role not in allowed:
            raise NotAllowedError("Your role does not allow this action")
        return user

    return check_role


AdminUser = Annotated[User, Depends(require_role(Role.ADMIN))]
