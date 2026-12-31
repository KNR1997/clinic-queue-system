# Clinic Queue System — Deployment Diagram

**Proposed demo setup.** One computer hosts the [web application](../../06-project-management/decisions/001-web-application.md) and PostgreSQL. This keeps the [local demo](../../01-project-initiation/risk-register.md) simple, but all screens lose live access if that computer goes offline. Hosting for a real clinic remains open.

![UML deployment diagram showing three browser clients connected over HTTPS to one demo computer running the FastAPI application and a local PostgreSQL database.](deployment-diagram.svg)

| Location | What runs there |
| --- | --- |
| Patient, staff and waiting room devices | Each browser runs the React interface. It sends [API requests](../api-specification.md) over HTTPS and receives live updates through Server-Sent Events (SSE). |
| Demo computer · Python | One Python web server (ASGI) delivers the React files and runs FastAPI under `/api`. All six [feature packages](package-diagram.md) run in the same backend. |
| Demo computer · PostgreSQL | The [repositories](class-diagram.md) use SQLAlchemy to access the local [clinic database](../database-design.md). Browsers have no direct database access. |

## Setup and demo checks

1. Build the React files with Vite, apply the [Alembic migrations](../technology-stack.md) and load fictional patient data. Open the same HTTPS site on each device.
2. Follow the [Call next sequence](sequence-diagrams.md#5-call-the-next-patient). After the server saves the ticket and event, verify that the [live update component](component-diagram.md) sends only the called ticket number and room to the public display.
3. Disconnect and reconnect a browser. Check that the latest view appears within the [five-second target](../../03-requirements/srs.md#5-non-functional-requirements).
