# Clinic Queue System — Package Diagram

This draft maps the six features in the [component diagram](component-diagram.md) to Python packages under `backend/app/`. They run together in [one FastAPI application](../technology-stack.md). Dashed arrows point to the package being used.

![UML package diagram with the six feature packages, the shared database package and the files inside queues.](package-diagram.svg)

## How to read the diagram

- When a patient **books a slot**, `bookings` checks availability through `schedules` and requests a ticket from `queues`. The appointment and ticket share one [database transaction](../database-design.md).
- When a doctor selects **Call next**, `queues` applies the [queue rules](../algorithms.md). After the transaction commits, it calls `wait_estimates` to recalculate waits and `live_updates` to publish the [permitted views](../api-specification.md).

The diagram expands `queues` as an example. Each feature keeps its own routes, schemas, services and repositories as needed. Features call each other’s services. Their repositories share the SQLAlchemy sessions and models in `db`.

The proposed [backend folder structure](folder-structure.md) places Alembic migrations in `backend/alembic/` and pytest tests in `backend/tests/`. The [frontend folder structure](../frontend-design/folder-structure.md) groups React pages by feature under `frontend/src/`.
