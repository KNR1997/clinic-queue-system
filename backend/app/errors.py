from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class ConflictError(Exception):
    """The request clashes with data that already exists."""


class NotSignedInError(Exception):
    """The request needs a valid sign-in."""


def conflict(request: Request, error: ConflictError) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, status_code=409)


def not_signed_in(request: Request, error: NotSignedInError) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, status_code=401)


def invalid_input(request: Request, error: RequestValidationError) -> JSONResponse:
    """Return 400, as the API specification requires, instead of FastAPI's 422.

    FastAPI's own response repeats the submitted values, which could include a
    password. This one names only the field and the problem.
    """
    errors = [
        {"field": ".".join(str(part) for part in e["loc"][1:]), "message": e["msg"]}
        for e in error.errors()
    ]
    return JSONResponse({"detail": "Invalid input", "errors": errors}, status_code=400)


def add_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ConflictError, conflict)
    app.add_exception_handler(NotSignedInError, not_signed_in)
    app.add_exception_handler(RequestValidationError, invalid_input)
