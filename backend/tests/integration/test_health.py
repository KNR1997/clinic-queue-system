from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db.session import get_session
from app.main import app

client = TestClient(app)


def test_health_is_ok_when_the_database_is_reachable():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_is_503_when_the_database_is_unreachable():
    # Port 1 has nothing listening, so the connection is refused.
    unreachable = create_engine(
        "postgresql+psycopg://clinic:clinic@127.0.0.1:1/clinic",
        connect_args={"connect_timeout": 2},
    )
    app.dependency_overrides[get_session] = lambda: Session(unreachable)
    try:
        response = client.get("/api/health")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 503
