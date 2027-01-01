"""Find out who sent a request. Other features import CurrentUser from here."""

from typing import Annotated

from fastapi import Depends
from fastapi.security import APIKeyCookie

from app.accounts.service import AccountService
from app.db.models import User
from app.db.session import SessionDep
from app.errors import NotSignedInError

SESSION_COOKIE = "session"

SessionToken = Annotated[
    str | None, Depends(APIKeyCookie(name=SESSION_COOKIE, auto_error=False))
]


def current_user(session: SessionDep, token: SessionToken) -> User:
    user = AccountService(session).user_for_token(token) if token else None
    if user is None:
        raise NotSignedInError("Sign in to continue")
    return user


CurrentUser = Annotated[User, Depends(current_user)]
