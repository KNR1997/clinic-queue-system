from fastapi import APIRouter, FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from app.accounts.router import router as accounts_router
from app.db.session import SessionDep
from app.errors import add_error_handlers

# Everything lives under /api because the same site will serve the React app.
app = FastAPI(
    title="Clinic Queue System",
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
)
add_error_handlers(app)
api = APIRouter(prefix="/api")


@api.get("/health")
def health(session: SessionDep) -> dict[str, str]:
    """Report whether the API can reach the database."""
    try:
        session.execute(text("SELECT 1"))
    except OperationalError as error:
        raise HTTPException(503, "Database unavailable") from error
    return {"status": "ok"}


api.include_router(accounts_router)

# Register feature routers on `api` above this line.
app.include_router(api)
