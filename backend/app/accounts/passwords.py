from argon2 import PasswordHasher

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Return a one-way hash. Argon2 adds a different random salt each time."""
    return _hasher.hash(password)
