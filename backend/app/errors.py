from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class AppError(Exception):
    """A problem to report to the user. Each kind has its own HTTP status."""

    status_code: int


class InvalidInputError(AppError):
    """Each field is valid alone, but together they break a rule."""

    status_code = 400


class NotSignedInError(AppError):
    """We do not know who sent the request."""

    status_code = 401


class NotAllowedError(AppError):
    """We know who sent the request, but their role may not do this."""

    status_code = 403


class NotFoundError(AppError):
    """The record does not exist."""

    status_code = 404


class ConflictError(AppError):
    """The request clashes with data that already exists."""

    status_code = 409


def app_error(request: Request, error: AppError) -> JSONResponse:
    return JSONResponse({"detail": str(error)}, status_code=error.status_code)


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
    app.add_exception_handler(AppError, app_error)
    app.add_exception_handler(RequestValidationError, invalid_input)
