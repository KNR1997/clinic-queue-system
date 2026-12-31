# Clinic Queue System — Business Rules

**Draft.** These rules follow the [SRS](srs.md) and [user stories](user-stories.md). Review the proposed queue order and time limits with [clinic staff](../02-research/interviews/receptionist-questionnaire.md) in [weeks 1–2](../01-project-initiation/project-plan.md).

## Booking and check-in

- Each doctor’s slot allows one active booking. Cancelling frees the slot.
- Booking creates a ticket. Check-in moves it into the doctor’s daily queue.
- Walk-ins need no account. Receptionists add them directly to the queue.

## Who goes next?

Each doctor calls urgent patients first. Within each group, the earliest priority time comes first.

| ID | Situation | Proposed rule |
| --- | --- | --- |
| QR-1 | Early, on time or up to 10 minutes late | Use the appointment time. |
| QR-2 | Walk-in | Use the check-in time. |
| QR-3 | Over 10 minutes late but under 30 | Use the check-in time. |
| QR-4 | Same urgency and priority time | Appointments go first, then the lower ticket number. |
| QR-5 | Urgent case | Staff must give a reason. Order urgent tickets by priority time. |
| QR-6 | First call unanswered for 3 minutes | Return the ticket to the queue using the original call time as its priority time. |
| QR-7 | Second missed call | Mark the ticket as a no-show. |
| QR-8 | No check-in 30 minutes after the appointment | Mark the ticket as a no-show. Register later arrivals as walk-ins. |

## Updates and privacy

- Update positions and wait estimates whenever the queue changes. Count only patients who have checked in.
- Estimate the wait by adding the time left in the current consultation to the doctor’s average consultation length for each patient ahead.
- Patients can view only their own ticket. The public screen shows only called ticket numbers and rooms.
- Log each change with the time, the person or process responsible and any reason given. Nobody can edit the log.

## Clinic review

Record decisions here and update the SRS when a rule changes.

| Rule ID | Question or proposed change | Evidence | Decision and date | Affected tests |
| --- | --- | --- | --- | --- |
| QR-1, QR-2 | Who goes first in the [early arrival example](../02-research/existing-system-analysis.md)? | Awaiting interview | Pending | AT-1 |
| QR-1, QR-3 | Should patients keep their priority if they arrive exactly 10 minutes late? | Awaiting interview | Pending | AT-2 and a new test at 10 minutes |
