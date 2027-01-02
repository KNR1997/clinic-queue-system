# Clinic queue backend

FastAPI and PostgreSQL. The layout follows the [backend folder structure](../docs/05-system-design/backend-design/folder-structure.md). Add each feature folder when work on that feature starts.

## Set up

You need [uv](https://docs.astral.sh/uv/) and Docker. Run these from `backend/`.

```powershell
Copy-Item .env.example .env
docker compose up -d --wait
uv sync
uv run alembic upgrade head
```

Create the first admin. They can then add other staff through the API.

```powershell
uv run python -m app.accounts.create_admin
```

## Run

```powershell
uv run uvicorn app.main:app --reload
```

- Health check: http://127.0.0.1:8000/api/health
- API docs: http://127.0.0.1:8000/api/docs
- Emails sent by the app: http://127.0.0.1:8026 (nothing leaves your computer)

## Test

The tests need the database running. They recreate a separate `clinic_test` database each time and leave your development data alone.

```powershell
uv run pytest
```

## Change the database

Edit `app/db/models.py`, then create a migration, read it and apply it.

```powershell
uv run alembic revision --autogenerate -m "add tickets"
uv run alembic upgrade head
```

`docker compose down` stops the database and keeps its data. Adding `-v` deletes the data.
