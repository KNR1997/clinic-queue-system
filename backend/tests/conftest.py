import pytest
from alembic import command
from alembic.config import Config
from argon2 import PasswordHasher
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, make_url, text
from sqlalchemy.orm import Session

from app.config import settings

# Point the app at a separate database before anything connects, so tests never
# touch development data.
dev_url = make_url(settings.database_url)
test_url = dev_url.set(database=f"{dev_url.database}_test")
settings.database_url = test_url.render_as_string(hide_password=False)
settings.cookie_secure = True

from app.accounts import passwords  # noqa: E402
from app.accounts.passwords import hash_password  # noqa: E402
from app.db.models import Role, User  # noqa: E402
from app.db.session import engine, get_session  # noqa: E402
from app.main import app  # noqa: E402

# Hashing is slow on purpose. Use the lightest setting so tests run quickly.
passwords._hasher = PasswordHasher(time_cost=1, memory_cost=8, parallelism=1)


@pytest.fixture(scope="session", autouse=True)
def test_database():
    """Create an empty test database and run every migration on it."""
    admin = create_engine(dev_url, isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        name = test_url.database
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
        connection.execute(text(f'CREATE DATABASE "{name}"'))
    admin.dispose()
    command.upgrade(Config("alembic.ini"), "head")
    yield
    engine.dispose()


@pytest.fixture
def session():
    """A session whose changes, even committed ones, are undone after the test."""
    with engine.connect() as connection:
        transaction = connection.begin()
        with Session(connection, join_transaction_mode="create_savepoint") as session:
            yield session
        transaction.rollback()


@pytest.fixture
def client(session):
    def request_session():
        try:
            yield session
        finally:
            # The app closes its session after each request, even after an error,
            # which discards uncommitted work. Do the same here.
            session.rollback()

    app.dependency_overrides[get_session] = request_session
    # HTTPS, because the session cookie is sent only over a secure connection.
    yield TestClient(app, base_url="https://testserver")
    app.dependency_overrides.clear()


@pytest.fixture
def sign_in_as(client, session):
    """Create an account with the given role, sign in and return its user ID."""

    def sign_in(role: Role) -> int:
        email, password = f"{role.lower()}@example.com", "correct horse"
        user = User(
            name=f"Test {role}",
            email=email,
            password_hash=hash_password(password),
            role=role,
        )
        session.add(user)
        session.commit()
        response = client.post(
            "/api/sessions", json={"email": email, "password": password}
        )
        assert response.json()["role"] == role
        return user.user_id

    return sign_in
