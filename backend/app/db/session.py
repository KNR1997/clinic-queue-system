from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    hide_parameters=True,  # Keep patient details out of error logs.
    connect_args={"connect_timeout": 5},
)
SessionLocal = sessionmaker(engine)


def get_session() -> Iterator[Session]:
    """Give each request its own session. Services decide when to commit."""
    with SessionLocal() as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
