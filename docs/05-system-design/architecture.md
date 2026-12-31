# Clinic Queue System — System Architecture

For one clinic, we propose a three-layer web application that the [four-person team](../01-project-initiation/feasibility-study.md) can deploy as a unit.

The [deployment diagram](backend-design/deployment-diagram.md) shows where each layer runs during the demo.

```mermaid
flowchart LR
    P[Patient portal] <-->|Bookings and own ticket| S[Application server]
    T[Receptionist and doctor screens] <-->|Check-ins and consultations| S
    A[Admin dashboard] <-->|Staff and schedules| S
    S -->|Called ticket number and room only| W[Waiting room screen]
    S <-->|Read and save records| DB[(Relational database)]
```

## Components and responsibilities

The [frontend architecture](frontend-design/architecture.md) shows how the React screens share components, state and API access.

The [component diagram](backend-design/component-diagram.md) shows how the FastAPI modules work together. The [package diagram](backend-design/package-diagram.md) maps them to Python packages. The [class diagram](backend-design/class-diagram.md) shows the models, services and repositories inside those packages.

| Layer | Responsibility |
| --- | --- |
| Browser | Sends requests over HTTPS and displays live updates for each [user role](../03-requirements/user-stories.md). |
| Application server | Checks permissions, manages bookings, applies the [queue rules](../03-requirements/business-rules.md) separately for each doctor and recalculates wait estimates. |
| Database | Stores profiles, schedules, appointments, tickets, wait estimates and an uneditable [queue event log](../04-system-analysis/data-flow-diagrams/README.md). It allows one active booking per doctor and slot. |

## How queue updates work

The [sequence diagrams](backend-design/sequence-diagrams.md) trace booking, check-in, doctor calls and live updates across the application.

1. When a doctor selects **Call next**, the server locks that doctor’s queue, marks the next waiting ticket as [Called](../04-system-analysis/state-diagrams/README.md) and logs the change in one database transaction. This prevents duplicate calls.
2. After saving each change, the server sends updates over HTTPS using Server-Sent Events. It sends patients only their own ticket, position and estimated wait. The public screen never receives names.
3. After reconnecting, each screen requests the latest data it can access.

The [SRS](../03-requirements/srs.md) targets 95% of updates within 2 seconds with 50 connected users and recovery within 5 seconds of reconnecting.

[Decision 001 — One web application](../06-project-management/decisions/001-web-application.md) · [Decision 002 — Technology stack and architectural decisions](technology-stack.md)
