# Clinic Queue System — State Diagrams

One ticket tracks each visit through the seven states in the [SRS](../../03-requirements/srs.md). Both diagrams share the **Waiting** state. The [time limits](../../03-requirements/business-rules.md) still need clinic confirmation.

## 1. Booking and check-in

[UC-1 to UC-4](../use-cases/README.md) · A booking creates a ticket immediately. A walk-in joins the queue directly.

```mermaid
stateDiagram-v2
    state Entry <<choice>>
    state "No-show" as NoShow
    [*] --> Entry
    Entry --> Waiting : Walk-in
    Entry --> Booked : Appointment
    Booked --> Waiting : Check in
    Booked --> Cancelled : Cancel booking
    Booked --> NoShow : No check-in after 30 minutes
    Cancelled --> [*]
    NoShow --> [*]
```

Patients up to 10 minutes late keep their appointment priority. Beyond 10 minutes, check-in time determines priority. If the patient hasn’t checked in 30 minutes after the appointment time, the ticket closes as a no-show. Later arrivals get a new walk-in ticket.

## 2. Waiting and consultation

[UC-1, UC-2, UC-3 and UC-5](../use-cases/README.md) · Marking a ticket urgent changes its priority while it remains **Waiting**.

```mermaid
stateDiagram-v2
    state "With doctor" as WithDoctor
    state "No-show" as NoShow
    Waiting --> Cancelled : Staff cancel
    Waiting --> Called : Call next
    Called --> Waiting : First missed call
    Called --> NoShow : Second missed call
    Called --> WithDoctor : Consultation starts
    WithDoctor --> Completed : Consultation ends
    Completed --> [*]
    Cancelled --> [*]
    NoShow --> [*]
```

If the first call goes unanswered for 3 minutes, the ticket returns to **Waiting** with the original call time as its priority time. **Completed**, **Cancelled** and **No-show** are final.

[Full ticket lifecycle](../../03-requirements/images/chart-7b1cea06840fd612.png) · [Activity diagrams](../activity-diagrams/README.md) · [Data flow diagrams](../data-flow-diagrams/README.md)
