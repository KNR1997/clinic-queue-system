# Open design issues

These problems were found while reviewing the documents on 31 December 2026. None of them blocks setting up the backend project. Each one needs a decision before the team builds the feature in the **Decide before** column.

The suggested fixes are proposals. Confirm the ones marked **Clinic** with [clinic staff](../02-research/interviews/receptionist-questionnaire.md).

| ID | Problem | Decide before building | Who decides | Database change | Status |
| --- | --- | --- | --- | --- | --- |
| OI-1 | [Missing a call can improve a patient's place](#oi-1-missing-a-call-can-improve-a-patients-place) | Missed calls | Clinic | None | Open |
| OI-2 | [A doctor can call a second patient too early](#oi-2-a-doctor-can-call-a-second-patient-too-early) | Call next | Team | None | Open |
| OI-3 | [Doctors cannot record days off](#oi-3-doctors-cannot-record-days-off) | Schedules and free slots | Clinic | New table | Open |
| OI-4 | [Reception cannot book or cancel bookings](#oi-4-reception-cannot-book-or-cancel-bookings) | Booking | Clinic | None | Open |
| OI-5 | [Very late patients lose live tracking](#oi-5-very-late-patients-lose-live-tracking) | Walk-ins | Team | None | Open |
| OI-6 | [Wait estimates miss some cases](#oi-6-wait-estimates-miss-some-cases) | Wait estimates | Team | None | Open |
| OI-7 | [Closing time is undefined](#oi-7-closing-time-is-undefined) | Automatic no-shows | Clinic | None | Open |

## OI-1 Missing a call can improve a patient's place

**Affects** · QR-6 in the [SRS](../03-requirements/srs.md), [business rules](../03-requirements/business-rules.md) and [algorithms](../05-system-design/algorithms.md)

After a first missed call, the ticket's priority time becomes the time of the call. If the doctor called the patient early, that time is earlier than their slot.

**Example** · A patient with a 10:00 slot is called at 09:50 and does not answer. Their priority time changes from 10:00 to 09:50. A walk-in who checks in at 09:55 would have gone first, but now goes second.

**Suggested fix** · Use the later of the current priority time and the call time.

## OI-2 A doctor can call a second patient too early

**Affects** · FR-13, NFR-2 and `POST /queue/call-next` in the [API specification](../05-system-design/api-specification.md)

The rules prevent the same ticket being called twice. They do not stop a doctor calling another patient while one is already **Called** or **With doctor**. Two quick requests with two patients waiting would call both.

**Suggested fix** · Reject the request with `409` while the doctor has a ticket in either state. Make the check while the queue is locked, and add a test with two waiting patients.

## OI-3 Doctors cannot record days off

**Affects** · FR-4, FR-6 and SCHEDULE in the [database design](../05-system-design/database-design.md)

Schedules repeat weekly. There is no way to record leave, sickness or a public holiday, so patients could book a day when the doctor is away. The documents also do not say what happens to existing bookings when working hours change or a doctor's account is deactivated.

**Suggested fix** · Add a table of dates when a doctor is unavailable and exclude those dates from free slots. Decide whether affected bookings are cancelled, moved or listed for reception to handle.

## OI-4 Reception cannot book or cancel bookings

**Affects** · FR-7, FR-14, SRS section 2.2 and the [API specification](../05-system-design/api-specification.md)

The SRS assumes reception can fully serve patients without a phone. The API lets only patients find free slots, book and cancel a **Booked** ticket. Reception can cancel only **Waiting** tickets.

**Suggested fix** · Let receptionists use these actions for any patient. The database already allows a patient record without an account.

## OI-5 Very late patients lose live tracking

**Affects** · QR-8, FR-10, FR-20 and `POST /walk-ins` in the [API specification](../05-system-design/api-specification.md)

A patient who arrives after the 30-minute limit is added again as a walk-in. That request takes only a name and phone number, so the new ticket is not linked to their account and they cannot see their position.

**Suggested fix** · Let reception choose an existing patient record when adding a walk-in.

## OI-6 Wait estimates miss some cases

**Affects** · FR-20, FR-21 and the [wait estimate algorithm](../05-system-design/algorithms.md#wait-estimates)

- **Before the doctor starts and during breaks.** The first patient in the queue is told 0 minutes, even if the doctor starts in half an hour.
- **Between queue changes.** Estimates are recalculated only when the queue changes, so the number shown does not count down.

**Suggested fix** · Add the time until the doctor's next working period, and refresh estimates on a timer such as once a minute.

## OI-7 Closing time is undefined

**Affects** · Ticket states in the [SRS](../03-requirements/srs.md) and [state diagrams](../04-system-analysis/state-diagrams/README.md)

Every ticket should end as **Completed**, **Cancelled** or **No-show**. Nothing says what happens to tickets still **Waiting** or **Called** when the clinic closes, or when walk-ins should stop being accepted.

**Suggested fix** · Have the system cancel these tickets at the end of the day with a logged reason. This adds a **Called** to **Cancelled** step to the allowed state changes.

## Closing an issue

Record the decision and date here, then update the affected documents and tests. Change the status to **Decided** once they match.
