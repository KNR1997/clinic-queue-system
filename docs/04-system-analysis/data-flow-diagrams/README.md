# Clinic Queue System — Data Flow Diagrams

Arrows show the data exchanged in the [six demo use cases](../use-cases/README.md). Rounded boxes represent processes and cylinders represent data stores.

## Level 0 — System overview

```mermaid
flowchart LR
    P[Patient] -->|Account, booking or cancellation| S(["0. Clinic Queue System"])
    S -->|Slots and booking status| P
    S -->|Own ticket, position and wait| P
    A[Administrator] -->|Staff and schedule changes| S
    S -->|Staff list and schedules| A
    S -->|Queue and ticket status| R[Receptionist]
    R -->|Arrivals and ticket changes| S
    S -->|Next ticket and queue| D[Doctor]
    D -->|Call request and visit times| S
    S -->|Called ticket number and room| W[Waiting room screen]
```

## Level 1 — Inside the system

Both views share D1 and D2. Two-way arrows indicate reads and writes. The [activity diagrams](../activity-diagrams/README.md) show when each step happens.

### Staff, schedules and bookings

[UC-1, UC-3 and UC-6](../use-cases/README.md)

```mermaid
flowchart TD
    A[Administrator] -->|Staff and schedule changes| M(["1. Manage staff and schedules"])
    M -->|Staff list and schedules| A
    P[Patient] -->|Account, booking or cancellation| B(["2. Manage patient bookings"])
    B -->|Slots and booking status| P
    M <-->|Staff and schedules| D1[("D1. Profiles and schedules")]
    B -->|Patient details| D1
    D1 -->|Profile and availability| B
    B <-->|Bookings and linked tickets| D2[("D2. Appointments and tickets")]
```

### Check-in, consultation and live updates

[UC-1, UC-2, UC-3, UC-4 and UC-5](../use-cases/README.md) · Walk-ins need no account. Each doctor has a separate queue. The system logs each change and any reason given. [Urgent tickets require a reason](../../03-requirements/business-rules.md).

```mermaid
flowchart LR
    D2[("D2. Appointments and tickets")] <-->|Bookings, tickets and times| Q(["3. Manage the queue"])
    R[Receptionist] -->|Arrivals and ticket changes| Q
    Q -->|Queue and ticket status| R
    D[Doctor] -->|Call request and visit times| Q
    Q -->|Next ticket and queue| D
    D1[("D1. Profiles and schedules")] -->|Room and slot length| Q
    Q -->|Walk-in details| D1
    Q -->|Change log entry| D3[("D3. Queue events")]
    Q -->|Called ticket number and room| W[Waiting room screen]
    Q -->|Queue order and visit times| E(["4. Update wait estimates"])
    E -->|Own ticket, position and wait| P[Patient]
    E -->|Estimate and timestamp| D4[("D4. Wait estimates")]
```

Under [FR-18 and NFR-6](../../03-requirements/srs.md), patients see only their own ticket. The public screen receives no names or other personal details.
