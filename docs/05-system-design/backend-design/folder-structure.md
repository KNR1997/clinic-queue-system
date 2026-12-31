# Clinic Queue System — Backend Folder Structure

This proposed layout groups the six [features](component-diagram.md) by responsibility within [one FastAPI application](../technology-stack.md). The tree expands `queues/` as an example. Other features use the same files as needed.

```text
backend/
├── app/
│   ├── main.py              # Create the app and register routers under /api
│   ├── config.py            # Read settings from environment variables
│   ├── accounts/            # Sign-in, staff accounts and roles
│   ├── schedules/           # Working hours, breaks and slot lengths
│   ├── bookings/            # Reserve and cancel appointments
│   ├── queues/              # Check-in, ticket order and consultations
│   │   ├── router.py        # FastAPI endpoints and permission checks
│   │   ├── schemas.py       # Pydantic request and response models
│   │   ├── service.py       # Business rules and transactions
│   │   └── repository.py    # Ticket and event queries
│   ├── wait_estimates/      # Calculate and record predicted waits
│   ├── live_updates/        # Send Server-Sent Events to each screen
│   └── db/
│       ├── models.py        # Shared SQLAlchemy models
│       └── session.py       # PostgreSQL connections and sessions
├── alembic/
│   └── versions/            # Database migration scripts
├── tests/
│   ├── unit/                # Queue rules and wait calculations
│   └── integration/         # API, database and concurrency tests
├── alembic.ini              # Migration configuration
├── pyproject.toml           # Python dependencies and pytest settings
└── .env.example             # Variable names and safe examples
```

## Conventions

- Use `snake_case` for packages, files and functions, `PascalCase` for [classes](class-diagram.md) such as `QueueService`, and `test_*.py` for pytest files.
- Routers call services, which use repositories for database access. Follow the [package diagram](package-diagram.md) when calling another feature’s service.
- Keep credentials out of Git. Use fictional patient data in tests and the [demo](deployment-diagram.md).

For [Call next](sequence-diagrams.md#5-call-the-next-patient), `queues/router.py` handles `POST /api/queue/call-next`. `QueueService` applies the ordering rules and uses `QueueRepository` to save the ticket and event together. After the transaction commits, it requests new wait estimates and live updates.
