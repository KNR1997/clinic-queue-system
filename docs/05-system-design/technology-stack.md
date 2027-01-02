# Clinic Queue System — Technology Stack and Architectural Decisions

**Decision 002 · Proposed · 28 December 2026**

The [four-person team](../01-project-initiation/feasibility-study.md) has [14 weeks](../01-project-initiation/project-plan.md) to demonstrate a complete clinic visit. React.js and FastAPI are the preferred frameworks. The supporting tools below are proposed for the prototype.

## Technology stack

| Area | Technology | Why it fits the clinic |
| --- | --- | --- |
| Frontend | React.js and TypeScript | Reuse ticket and schedule components across the [screens](ui-ux/README.md). TypeScript helps catch mismatches in ticket fields and states during development. |
| Interface components | Ant Design | Use ready-made tables, forms and date pickers for the staff and patient screens. |
| Frontend data | TanStack Query and axios | Load, cache and refresh API data, and handle request errors in one place. |
| Frontend tooling | Vite | Run the React interface locally and build the files for deployment. |
| Frontend testing | Vitest, Testing Library and MSW | Test pages the way a user operates them, with fake API replies. |
| Backend | Python and FastAPI | Group [API endpoints](api-specification.md) by feature and keep queue calculations in independently testable Python functions. |
| Validation | Pydantic | Check request fields and define exactly what each response can contain. The public display needs only the called ticket number and room. |
| Database | PostgreSQL | Enforce one active booking per doctor and slot. Use transactions to keep each ticket change and its event together. |
| Data access | SQLAlchemy and Alembic | SQLAlchemy maps Python objects to the [database tables](database-design.md). Alembic records schema changes so teammates can apply the same migrations. |
| Live updates | Server-Sent Events (SSE) | Push changes to open screens while users send actions through ordinary HTTPS requests. |
| Backend testing | pytest | Repeat the [queue examples](algorithms.md) with different arrival times and test simultaneous requests against PostgreSQL using fictional data. |

## Architectural decisions

### One backend with feature modules

[Decision 001](../06-project-management/decisions/001-web-application.md) considered separate services and a single application. We propose a **modular monolith** with modules for accounts, schedules, bookings, queues, wait estimates and live updates. One FastAPI backend keeps deployment simple and lets related changes share a transaction. A change to one module requires redeploying the backend.

### Layered architecture

React handles the interface. FastAPI routers receive requests and check session permissions. Pydantic schemas define the input and output fields. Services apply the [business rules](../03-requirements/business-rules.md) and control transactions. Repositories read and write PostgreSQL data. This separation lets the team test queue rules without running the browser.

### How Call next works

1. The doctor selects **Call next**. React sends `POST /api/queue/call-next` with the session cookie.
2. The queue service locks that doctor’s daily queue and selects the first waiting ticket. An empty queue returns `204`.
3. The service saves the **Called** state and event in one transaction. After it commits, the server recalculates waits and sends each screen its [permitted view](architecture.md).

## Prototype checks

Use the [SRS acceptance criteria](../03-requirements/srs.md) and record [test results](../07-testing/test-results.md) for the main [project risks](../01-project-initiation/risk-register.md).

- **Live updates (NFR-1, NFR-3)** — Keep 50 users connected over SSE. Check that at least 95% of changes appear within 2 seconds and that screens refresh within 5 seconds of reconnecting.
- **Concurrency (NFR-2, AT-5, AT-7)** — With one waiting ticket, send two simultaneous calls. Expect one success and one `204`. Repeat 100 times. For two simultaneous bookings of the same slot, expect one success and one `409`.
- **Privacy (NFR-6, AT-8)** — Deny access to another patient’s ticket and verify that the public event stream contains only called ticket numbers and rooms.
