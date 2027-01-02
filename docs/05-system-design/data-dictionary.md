# Clinic Queue System — Data Dictionary

This draft follows the [database design](database-design.md) and [SRS section 6](../03-requirements/srs.md). PK means primary key, FK means foreign key and — means no default. A conditional field becomes required when its rule applies. PostgreSQL table names are the lower-case plurals of these entities, such as `users` and `patients`.

## Accounts and schedules

| Entity | Field | Meaning | Type | Required | Default | Constraints or references |
| --- | --- | --- | --- | --- | --- | --- |
| USER | `user_id` | Account ID | int | Yes | Generated | PK |
| USER | `name` | Account holder’s name | string | Yes | — | Nonblank |
| USER | `email` | Sign-in email | string | Yes | — | Unique, stored in lower case |
| USER | `password_hash` | Salted password hash | string | Yes | — | Never store the plain password, which must be 8 to 128 characters |
| USER | `role` | Access level | string | Yes | — | Patient, Receptionist, Doctor or Admin. Cannot change to or from Doctor |
| USER | `active` | Sign-in allowed | boolean | Yes | true | Deactivate to block access |
| USER_SESSION | `token_hash` | Hash of the session cookie | string | Yes | — | PK. Never store the cookie value itself |
| USER_SESSION | `user_id` | Signed-in account | int | Yes | — | FK to USER |
| USER_SESSION | `expires_at` | When the session ends | datetime | Yes | 12 hours after sign-in | Row deleted on sign-out |
| PASSWORD_RESET | `token_hash` | Hash of the emailed token | string | Yes | — | PK. Never store the token itself |
| PASSWORD_RESET | `user_id` | Account to reset | int | Yes | — | FK to USER |
| PASSWORD_RESET | `expires_at` | When the link stops working | datetime | Yes | 30 minutes after the request | Row deleted once used |
| PATIENT | `patient_id` | Patient ID | int | Yes | Generated | PK |
| PATIENT | `user_id` | Linked account | int | No | null | FK to USER, unique when present |
| PATIENT | `name` | Patient’s name | string | Yes | — | Nonblank |
| PATIENT | `phone` | Contact number | string | No | null | Patients can visit without a phone |
| DOCTOR | `doctor_id` | Doctor ID | int | Yes | Generated | PK |
| DOCTOR | `user_id` | Doctor’s account | int | Yes | — | Unique FK to USER with Doctor role |
| DOCTOR | `room` | Consultation room | string | Yes | — | Shown with the called ticket number |
| DOCTOR | `slot_minutes` | Slot length in minutes | int | Yes | — | Greater than 0, up to 480 in the API |
| SCHEDULE | `schedule_id` | Working period ID | int | Yes | Generated | PK |
| SCHEDULE | `doctor_id` | Scheduled doctor | int | Yes | — | FK to DOCTOR |
| SCHEDULE | `weekday` | Day of the week | int | Yes | — | 1 (Monday) to 7 (Sunday) |
| SCHEDULE | `start_time` | Period start | time | Yes | — | Before `end_time` |
| SCHEDULE | `end_time` | Period end | time | Yes | — | No overlap for the same doctor and weekday |

## Tickets and appointments

Each visit has one ticket. A booking starts as **Booked**. A walk-in starts as **Waiting** without an appointment. Only the ticket tracks the [visit state](../04-system-analysis/state-diagrams/README.md).

| Entity | Field | Meaning | Type | Required | Default | Constraints or references |
| --- | --- | --- | --- | --- | --- | --- |
| TICKET | `ticket_id` | Visit ID | int | Yes | Generated | PK |
| TICKET | `patient_id` | Patient attending | int | Yes | — | FK to PATIENT |
| TICKET | `doctor_id` | Current doctor | int | Yes | — | FK to DOCTOR, changes on transfer |
| TICKET | `visit_date` | Day of the visit | date | Yes | — | Slot date or walk-in date |
| TICKET | `number` | Public ticket number | int | Yes | Generated | Unique across the clinic per `visit_date` |
| TICKET | `state` | Visit progress | string | Yes | By visit type | Booked, Waiting, Called, With doctor, Completed, Cancelled or No-show |
| TICKET | `urgent` | Urgent priority | boolean | Yes | false | Requires a logged reason when set to true |
| TICKET | `priority_time` | Time used for queue order | datetime | Conditional | null | Set at check-in (QR-1 to QR-3). After the first missed call, use that call’s time (QR-6). |
| TICKET | `missed_calls` | Unanswered calls | int | Yes | 0 | 0–2, with 2 causing a no-show |
| TICKET | `checked_in_at` | Actual check-in time | datetime | Conditional | null | Set when the patient joins the queue |
| TICKET | `called_at` | Most recent call | datetime | Conditional | null | Set on each call |
| TICKET | `started_at` | Consultation start | datetime | Conditional | null | Set when the doctor starts the visit |
| TICKET | `finished_at` | Consultation end | datetime | Conditional | null | Set on completion, at or after `started_at` |
| APPOINTMENT | `ticket_id` | Linked visit | int | Yes | — | PK and FK to TICKET |
| APPOINTMENT | `booked_doctor_id` | Originally booked doctor | int | Yes | — | FK to DOCTOR, unchanged on transfer |
| APPOINTMENT | `slot_time` | Booked date and time | datetime | Yes | — | Unique per booked doctor while `released_at` is null |
| APPOINTMENT | `released_at` | Time the slot became free | datetime | Conditional | null | Set on cancellation |

In the [early arrival example](../02-research/existing-system-analysis.md), a patient checks in at 09:45 for a 10:00 slot. Under [QR-1](../03-requirements/business-rules.md), `checked_in_at` is 09:45 and `priority_time` is 10:00.

## Wait estimates, queue events and settings

Keep each estimate to [compare predicted and actual waits](../02-research/literature-review.md). Queue events cannot be edited or deleted. Each event identifies exactly one user or system process.

| Entity | Field | Meaning | Type | Required | Default | Constraints or references |
| --- | --- | --- | --- | --- | --- | --- |
| WAIT_ESTIMATE | `estimate_id` | Estimate ID | int | Yes | Generated | PK |
| WAIT_ESTIMATE | `ticket_id` | Waiting visit | int | Yes | — | FK to TICKET |
| WAIT_ESTIMATE | `minutes` | Expected remaining wait | int | Yes | — | 0 or more minutes |
| WAIT_ESTIMATE | `calculated_at` | Calculation time | datetime | Yes | Now | Record at check-in and on queue changes |
| QUEUE_EVENT | `event_id` | Log entry ID | int | Yes | Generated | PK |
| QUEUE_EVENT | `ticket_id` | Affected visit | int | Yes | — | FK to TICKET |
| QUEUE_EVENT | `user_id` | Person who acted | int | Conditional | null | FK to USER for manual actions |
| QUEUE_EVENT | `system_process` | Process that acted | string | Conditional | null | Required for automatic actions |
| QUEUE_EVENT | `action` | Queue change | string | Yes | — | One entry per change |
| QUEUE_EVENT | `reason` | Reason for the change | string | Conditional | null | Required when marking a ticket urgent |
| QUEUE_EVENT | `occurred_at` | Time of the change | datetime | Yes | Now | Save with the ticket change |
| SETTING | `name` | Queue time limit | string | Yes | — | PK |
| SETTING | `value_minutes` | Limit in minutes | int | Yes | By setting | 0 or more minutes |

The [proposed settings](../03-requirements/business-rules.md) await clinic confirmation. `grace_period` allows 10 minutes for late check-in, `call_timeout` allows 3 minutes to answer a call and `no_show_delay` allows 30 minutes after the slot before marking a no-show.
