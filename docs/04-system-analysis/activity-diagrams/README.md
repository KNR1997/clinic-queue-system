# Clinic Queue System — Activity Diagrams

These diagrams follow the [user stories](../../03-requirements/user-stories.md). The [queue rules and time limits](../../03-requirements/business-rules.md) still need clinic confirmation.

## 1. Set up the schedule and book a visit

[UC-6 and UC-1](../use-cases/README.md)

```mermaid
flowchart TD
    A["Administrator sets up the doctor’s account"] --> B["Administrator sets hours, breaks and slot length"]
    B --> C["Patient signs in and selects the doctor"]
    C --> D["Patient chooses a free slot"]
    D --> E{"Slot still free?"}
    E -->|No| D
    E -->|Yes| F(["System books the slot and creates a ticket"])
```

## 2. Check in a patient

[UC-1, UC-2 and UC-4](../use-cases/README.md) · Each doctor has one queue. A walk-in needs no account.

```mermaid
flowchart TD
    A["Receptionist checks for a booking"] --> B{"Active booking?"}
    B -->|No| C["Receptionist adds a walk-in"]
    B -->|Yes| D["Receptionist checks in the patient"]
    D --> E{"Over 10 minutes late?"}
    E -->|No| F["System uses the appointment time"]
    E -->|Yes| G["System uses the check-in time"]
    C --> G
    F --> H(["Ticket joins the doctor’s queue"])
    G --> H
```

## 3. Give an urgent case priority

[UC-2](../use-cases/README.md) · Staff decide urgency.

```mermaid
flowchart TD
    A["Staff request urgent priority"] --> B{"Reason provided?"}
    B -->|No| C(["System leaves priority unchanged"])
    B -->|Yes| D["System records who acted, when and why"]
    D --> E(["Ticket moves ahead of non-urgent tickets"])
```

## 4. Call the next patient

[UC-1 and UC-5](../use-cases/README.md) · Urgent tickets come first. Within each group, the earliest priority time comes first.

```mermaid
flowchart TD
    A["Doctor calls the next ticket"] --> B["Screen shows only ticket number and room"]
    B --> C{"Patient responds?"}
    C -->|Yes| D["Doctor starts the consultation"]
    D --> E(["Doctor completes the visit"])
    C -->|No| F["Staff record the missed call"]
    F --> G{"First missed call?"}
    G -->|Yes| H(["After 3 minutes, system restores the ticket using the call time"])
    G -->|No| I(["System marks the ticket as a no-show"])
```

## 5. Handle a cancellation or missed appointment

[UC-3 and UC-4](../use-cases/README.md) · If a patient arrives after a no-show, the receptionist adds them as a walk-in.

```mermaid
flowchart TD
    A{"Ticket status?"}
    A -->|Booked| B{"What happened?"}
    B -->|Patient cancels| C(["System cancels the ticket and frees the slot"])
    B -->|No check-in 30 minutes after the slot| D(["System marks the ticket as a no-show"])
    A -->|Waiting| E["Staff cancel the ticket"]
    E --> F(["System removes it from the queue"])
```

After every queue change, the system logs the action and updates positions and estimated waits. Patients see only their own ticket.
