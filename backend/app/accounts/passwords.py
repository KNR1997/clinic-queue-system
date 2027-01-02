import secrets

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Return a one-way hash. Argon2 adds a different random salt each time."""
    return _hasher.hash(password)


# A hash that no password matches, used when an account does not exist.
_NO_ACCOUNT = hash_password(secrets.token_hex())


def password_matches(password_hash: str | None, password: str) -> bool:
    """Check a password, taking just as long when there is no account.

    Answering faster for unknown emails would reveal who is registered.
    """
    try:
        return _hasher.verify(password_hash or _NO_ACCOUNT, password)
    except VerifyMismatchError:
        return False
