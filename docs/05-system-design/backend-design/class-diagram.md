# Clinic Queue System — Class Diagram

These two UML views show proposed Python classes for the [FastAPI backend](../technology-stack.md). They follow the [component](component-diagram.md) and [package](package-diagram.md) diagrams.

## 1. Data models

The SQLAlchemy models in `app/db/models.py` represent the entities in the [database design](../database-design.md). The diagram leaves out `UserSession`, which records who is signed in, and `PasswordReset`, which holds one-time reset links. The diagram shows selected [fields](../data-dictionary.md) and methods. Read `0..1` as optional, `0..*` as zero or more and `1..*` as one or more.

![UML model classes showing Ticket, its patient and doctor, an optional appointment, queue events and wait estimates.](class-diagram.svg)

Each visit has one `Ticket`, which holds the [visit state](../../04-system-analysis/state-diagrams/README.md). A walk-in needs a patient record but can visit without a user account or appointment. An [optional transfer](../../03-requirements/user-stories.md) changes the ticket’s doctor while the appointment keeps the original doctor. `Setting` holds clinic-wide time limits.

## 2. Services and repositories

Each feature’s `service.py` applies business rules and its `repository.py` handles database access where needed. A dashed arrow points to a class the caller uses. The `+` marks a public method.

![UML service classes showing booking and queue operations, repository dependencies, wait estimation and live updates.](service-classes.svg)

When a doctor selects **Call next**, `QueueService` asks `QueueRepository` to lock the daily queue. The service applies the [ordering rules](../algorithms.md) and saves the ticket and event in one transaction. Once it commits, the service requests new estimates and publishes updates. The [waiting room stream](../api-specification.md) uses the Pydantic schema `PublicCall` to send only the ticket number and room.
