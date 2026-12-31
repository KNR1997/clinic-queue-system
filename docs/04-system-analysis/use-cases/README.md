# Clinic Queue System — Use Cases

These [demo scenarios](../../01-project-initiation/project-plan.md) follow [SRS section 7](../../03-requirements/srs.md). The [user stories](../../03-requirements/user-stories.md) link each case to its requirements. The [queue rules](../../03-requirements/business-rules.md) still need clinic confirmation.

## UC-1 — A booked patient sees the doctor

1. The patient registers or signs in, chooses a doctor and books a free slot. If someone else books it first, the patient chooses another slot.
2. On arrival, the receptionist checks the patient into that doctor’s queue.
3. The patient sees their own ticket, live position and estimated wait.
4. When the doctor calls the patient, the waiting room screen shows only the ticket number and room.
5. The doctor starts and finishes the consultation. The ticket becomes **Completed**.

**Stories** · US-01, US-02, US-04, US-05, US-06, US-10, US-11

## UC-2 — An urgent walk-in joins a busy queue

1. The receptionist adds a walk-in without creating an account.
2. Staff mark the ticket urgent and enter a reason.
3. The system prioritizes the ticket over non-urgent tickets, records who made the change and why, and updates waiting patients’ positions and estimates.

If staff omit the reason, the system rejects the priority change. The walk-in keeps their place based on check-in time.

**Stories** · US-07, US-08, US-04

## Other demo cases

| Use case | What happens | Stories |
| --- | --- | --- |
| UC-3 — Cancel a visit | A patient cancels a booking and frees the slot. Staff can also cancel a waiting ticket. | US-03, US-09 |
| UC-4 — Handle a late arrival | Patients up to 10 minutes late keep their appointment time for queue order. After that, check-in time applies. At 30 minutes without check-in, the system marks a no-show. Receptionists add later arrivals as walk-ins. | US-06, US-07, US-10 |
| UC-5 — Handle a missed call | After 3 minutes without a response, staff record a missed call. The ticket rejoins the queue using the original call time. A second missed call results in a no-show. | US-09 |
| UC-6 — Set up a doctor’s schedule | An administrator creates the doctor’s account and sets hours, breaks and slot length. Patients see only available slots. | US-12, US-13 |

## Later options

- **Should have** · Administrators adjust time limits and review reports. Receptionists transfer waiting tickets between doctors (US-14, US-15, US-16).
- **Could have** · Patients check in by QR code or receive an alert before their turn (US-17, US-18).
