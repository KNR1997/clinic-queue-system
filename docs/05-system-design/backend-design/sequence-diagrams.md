# Clinic Queue System — Sequence Diagrams

These drafts trace the [six demo use cases](../../04-system-analysis/use-cases/README.md) through the [components](component-diagram.md), [Python packages](package-diagram.md) and [classes](class-diagram.md). Each user acts through React. [API paths](../api-specification.md) omit the `/api` prefix.

**Booked visit** · [Schedule](#1-set-up-a-doctors-schedule) → [Booking](#2-book-an-appointment) → [Check-in](#3-check-in-a-booked-patient) → [Call next](#5-call-the-next-patient) → [Consultation or missed call](#6-complete-a-visit-or-record-a-missed-call)

**Other paths** · [Urgent walk-in](#4-add-a-walk-in-and-mark-the-ticket-urgent) · [Cancellation](#7-cancel-a-visit) · [Live updates](#8-refresh-the-live-screens)

FastAPI checks permissions and ticket ownership. A patient requesting another patient’s ticket receives `403`. Services use SQLAlchemy repositories to save each ticket change and its event in one [PostgreSQL transaction](../database-design.md). Successful queue changes trigger live updates after commit.

## 1. Set up a doctor’s schedule

**UC-6** · The administrator sets the slot length and working periods. Gaps between periods are breaks.

```mermaid
sequenceDiagram
    actor A as Administrator
    participant API as FastAPI
    participant C as AccountService
    participant S as ScheduleService
    participant R as ScheduleRepository
    A->>API: POST /staff
    API->>C: Create doctor account
    C-->>API: Doctor ID
    API-->>A: 201 Doctor created
    A->>API: PUT /doctors/{doctor_id}/schedule
    API->>S: set_hours(doctor, periods)
    alt Periods overlap
        S-->>API: Invalid schedule
        API-->>A: 400 Correct the hours
    else Valid schedule
        S->>R: save_periods(doctor, periods)
        R-->>S: Saved
        S-->>API: Weekly schedule
        API-->>A: 200 Schedule saved
    end
```

## 2. Book an appointment

**UC-1 · AT-7** · After registration or sign-in, the patient chooses a free slot. If the slot is already taken, the API returns `409`. The [unique index](../database-design.md) also catches competing bookings that pass the availability check together.

```mermaid
sequenceDiagram
    actor P as Patient
    participant API as FastAPI
    participant B as BookingService
    participant S as ScheduleService
    participant Q as QueueService
    participant R as BookingRepository
    P->>API: GET /doctors/{doctor_id}/slots
    API->>S: free_slots(doctor, date)
    S-->>API: Available times
    API-->>P: 200 Available times
    P->>API: POST /appointments
    API->>B: book(patient, doctor, slot)
    B->>S: is_available(doctor, slot)
    S-->>B: Available
    B->>Q: new_ticket(patient, doctor, day)
    Q-->>B: Booked ticket awaiting commit
    B->>R: save(appointment)
    alt Slot secured
        R-->>B: Appointment saved
        B->>B: Commit appointment, ticket and event
        B-->>API: Booked ticket
        API-->>P: 201 Booked
    else Another patient booked first
        R-->>B: Duplicate slot
        B->>B: Roll back all three records
        B-->>API: Slot taken
        API-->>P: 409 Choose another time
    end
```

## 3. Check in a booked patient

**UC-1, UC-4 · AT-1, AT-2** · The [time limits](../../03-requirements/business-rules.md) are proposed defaults. If the patient has not checked in 30 minutes after the slot, the server automatically marks the ticket **No-show**.

```mermaid
sequenceDiagram
    actor R as Receptionist
    participant API as FastAPI
    participant Q as QueueService
    participant DB as QueueRepository
    opt Still Booked at the 30-minute deadline
        Q->>Q: mark_no_shows(now)
        Q->>DB: Save No-show and event
    end
    R->>API: POST /tickets/{ticket_id}/check-in
    API->>Q: check_in(ticket_id)
    alt Already a no-show
        Q-->>API: Ticket closed
        API-->>R: 409 Add a new walk-in
    else Still Booked
        alt Early or up to 10 minutes late
            Q->>Q: Use slot time for priority
        else Over 10 but under 30 minutes late
            Q->>Q: Use check-in time for priority
        end
        Q->>DB: Save Waiting ticket and event
        DB-->>Q: Saved
        Q-->>API: Waiting ticket
        API-->>R: 200 Checked in
    end
```

## 4. Add a walk-in and mark the ticket urgent

**UC-2 · AT-3, AT-4** · A walk-in needs no account. The ticket starts with check-in time as its priority time.

```mermaid
sequenceDiagram
    actor R as Receptionist
    participant API as FastAPI
    participant Q as QueueService
    participant DB as QueueRepository
    R->>API: POST /walk-ins
    API->>Q: add_walk_in(patient, doctor)
    Q->>DB: Save Waiting ticket and event
    DB-->>Q: Saved
    Q-->>API: Waiting ticket
    API-->>R: 201 Ticket created
    R->>API: POST /tickets/{ticket_id}/urgent
    alt Missing or blank reason
        API-->>R: 400 Enter a reason
    else Reason supplied
        API->>Q: mark_urgent(ticket_id, reason)
        Q->>DB: Save urgent flag and log staff reason
        DB-->>Q: Saved
        Q-->>API: Updated ticket
        API-->>R: 200 Marked urgent
    end
```

## 5. Call the next patient

**UC-1 · AT-5** · The doctor’s queue stays locked while the service applies the [ordering rules](../algorithms.md) and saves the result. If two requests compete for the last waiting ticket, the second sees an empty queue.

```mermaid
sequenceDiagram
    actor D as Doctor
    participant API as FastAPI
    participant Q as QueueService
    participant R as QueueRepository
    D->>API: POST /queue/call-next
    API->>Q: call_next(doctor)
    Q->>R: lock_queue(doctor, date)
    Q->>R: waiting_tickets(doctor, date)
    R-->>Q: Today's waiting tickets
    alt No one waiting
        Q->>Q: Release lock
        Q-->>API: No ticket
        API-->>D: 204 Queue empty
    else Patients waiting
        Q->>Q: Mark first ticket Called and set called_at
        Q->>R: save(ticket)
        Q->>R: append_event(event)
        Q->>Q: Commit and release lock
        Q-->>API: Called ticket
        API-->>D: 200 Called
    end
```

## 6. Complete a visit or record a missed call

**UC-1, UC-5 · AT-6** · The server rejects early missed-call requests with `409`. The [ticket state](../../04-system-analysis/state-diagrams/README.md) determines which actions are available.

```mermaid
sequenceDiagram
    actor D as Doctor
    actor R as Receptionist
    participant API as FastAPI
    participant Q as QueueService
    participant DB as QueueRepository
    alt Patient responds
        D->>API: POST /tickets/{ticket_id}/start
        API->>Q: start_visit(ticket_id)
        Q->>DB: Save With doctor, start time and event
        Q-->>API: With doctor
        API-->>D: 200 Visit started
        D->>API: POST /tickets/{ticket_id}/finish
        API->>Q: finish_visit(ticket_id)
        Q->>DB: Save Completed, finish time and event
        Q-->>API: Completed
        API-->>D: 200 Visit finished
    else No response after 3 minutes
        R->>API: POST /tickets/{ticket_id}/missed-call
        API->>Q: record_miss(ticket_id)
        alt First miss
            Q->>DB: Save Waiting with call time as priority
        else Second miss
            Q->>DB: Save No-show
        end
        Q->>DB: append_event(event)
        Q-->>API: Updated ticket
        API-->>R: 200 Waiting or No-show
    end
```

## 7. Cancel a visit

**UC-3** · Patients can cancel their own **Booked** tickets. Receptionists can cancel **Waiting** tickets. A cancelled appointment remains on record and its slot reopens.

```mermaid
sequenceDiagram
    actor U as Patient or receptionist
    participant API as FastAPI
    participant B as BookingService
    participant Q as QueueService
    participant R as BookingRepository
    U->>API: POST /tickets/{ticket_id}/cancel
    alt Ticket has an appointment
        API->>B: cancel(ticket_id)
        B->>Q: cancel_ticket(ticket_id)
        Q-->>B: Cancellation and event pending
        B->>R: release_slot(ticket_id)
        B->>B: Commit cancellation and slot release
        B-->>API: Cancelled ticket
    else Waiting walk-in
        API->>Q: cancel_ticket(ticket_id)
        Q->>Q: Commit cancellation and event
        Q-->>API: Cancelled ticket
    end
    API-->>U: 200 Cancelled
```

## 8. Refresh the live screens

**FR-17, FR-18, FR-20, FR-21 · AT-8, AT-9** · After each committed queue change, the server [recalculates waits](../algorithms.md) and sends each screen its own view through Server-Sent Events (SSE).

```mermaid
sequenceDiagram
    participant Q as QueueService
    participant W as WaitEstimateService
    participant R as WaitEstimateRepository
    participant L as LiveUpdateService
    participant P as Patient portal
    participant S as Staff screens
    participant D as Public display
    Q->>W: recalculate(doctor)
    W->>R: recent_durations(doctor, 10)
    R-->>W: Completed consultation times
    loop Each waiting ticket
        W->>W: estimate(ticket)
        W->>R: save(estimate)
    end
    W-->>Q: Updated positions and waits
    loop Each affected patient
        Q->>L: publish_tickets(patient)
        L-)P: Own tickets, position and wait
    end
    Q->>L: publish_queue(doctor)
    L-)S: Queue for authorized staff
    Q->>L: publish_calls(calls)
    L-)D: Called ticket numbers and rooms only
```

On reconnect, each screen repeats its authorized GET request to recover the latest view within the [five-second target](../architecture.md).
