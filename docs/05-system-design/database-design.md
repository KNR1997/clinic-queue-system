# Clinic Queue System — Database Design

The [relational database](architecture.md) uses one ticket per visit. Only the ticket stores the [visit state](../04-system-analysis/state-diagrams/README.md). A walk-in needs a patient record but can join the queue without an account or appointment.

## Entity relationship diagram

The diagram shows selected fields from [SRS section 6](../03-requirements/srs.md). PK means primary key, FK means foreign key and UK means unique key.

```mermaid
erDiagram
    USER o|--o| PATIENT : "has profile"
    USER ||--o{ USER_SESSION : "signed in with"
    USER ||--o{ PASSWORD_RESET : requests
    USER ||--o| DOCTOR : "has profile"
    DOCTOR ||--o{ SCHEDULE : works
    DOCTOR ||--o{ APPOINTMENT : "booked for"
    DOCTOR ||--o{ TICKET : handles
    PATIENT ||--o{ TICKET : holds
    TICKET ||--o| APPOINTMENT : "links to"
    TICKET ||--o{ WAIT_ESTIMATE : has
    TICKET ||--|{ QUEUE_EVENT : records
    USER o|--o{ QUEUE_EVENT : performs

    USER {
        int user_id PK
        string name
        string email UK
        string password_hash
        string role
        boolean active
    }
    USER_SESSION {
        string token_hash PK
        int user_id FK
        datetime expires_at
    }
    PASSWORD_RESET {
        string token_hash PK
        int user_id FK
        datetime expires_at
    }
    PATIENT {
        int patient_id PK
        int user_id FK, UK "optional"
        string name
        string phone
    }
    DOCTOR {
        int doctor_id PK
        int user_id FK, UK
        string room
        int slot_minutes
    }
    SCHEDULE {
        int schedule_id PK
        int doctor_id FK
        int weekday
        time start_time
        time end_time
    }
    TICKET {
        int ticket_id PK
        int patient_id FK
        int doctor_id FK
        date visit_date
        int number
        string state
        boolean urgent
        datetime priority_time
        int missed_calls
        datetime checked_in_at
        datetime called_at
        datetime started_at
        datetime finished_at
    }
    APPOINTMENT {
        int ticket_id PK, FK
        int booked_doctor_id FK
        datetime slot_time
        datetime released_at "optional"
    }
    WAIT_ESTIMATE {
        int estimate_id PK
        int ticket_id FK
        int minutes
        datetime calculated_at
    }
    QUEUE_EVENT {
        int event_id PK
        int ticket_id FK
        int user_id FK "optional"
        string system_process "optional"
        string action
        string reason "optional"
        datetime occurred_at
    }
    SETTING {
        string name PK
        int value_minutes
    }
```

## Constraints and transactions

| Area | Rule |
| --- | --- |
| Schedules | A doctor’s working periods cannot overlap. Gaps between periods represent breaks. |
| Bookings | Create the ticket and appointment in one transaction. A unique index on `(booked_doctor_id, slot_time)` applies while `released_at` is null. Cancelling the ticket sets `released_at` in the same transaction, freeing the slot. |
| Daily queue | Ticket numbers are unique across the clinic each day. **Call next** locks the doctor’s queue, selects the next waiting ticket using the [business rules](../03-requirements/business-rules.md) and marks it as called in one transaction. |
| [Transfers](../03-requirements/user-stories.md) | Change the ticket’s doctor and keep the original doctor on the appointment. |
| Event log | Save each change and its event together. Identify either the user or the system process. Marking a ticket urgent requires a reason. The database blocks edits and deletions of events. |
| Wait estimates | Keep each timestamped estimate. To [measure accuracy](../02-research/literature-review.md), compare the estimate at check-in with the actual wait from check-in to consultation start. |

See the [data dictionary](data-dictionary.md) for field definitions, defaults and constraints.
