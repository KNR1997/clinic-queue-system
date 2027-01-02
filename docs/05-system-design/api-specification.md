# Clinic Queue System — API Specification

**Draft.** All paths start with `/api`. Use HTTPS and JSON with the [data dictionary](data-dictionary.md) field names. The server checks [role permissions](../03-requirements/user-stories.md) on every request. Patients can access only their own tickets and doctors only their own queues.

Successful requests return `200` unless stated otherwise. Common errors are `400` for invalid input, `401` for missing or invalid sign-in, `403` for denied access, `404` for missing records and `409` for conflicts. Every error has a `detail` message. A `400` for invalid fields also lists each `field` and `message` under `errors`, without repeating the submitted values.

## Accounts and schedules

| Operation | Method and path | Allowed roles | Request | Response | Errors | Requirement IDs |
| --- | --- | --- | --- | --- | --- | --- |
| Register patient | `POST /patients` | Public | name, email, password, optional phone | 201, patient_id | 409 email taken | FR-1 |
| Sign in | `POST /sessions` | Public | email, password | Session cookie, name, role and doctor_id for doctors | 401 invalid or inactive account | FR-1, FR-2 |
| Check session | `GET /sessions/current` | Signed-in users | — | Name, role and doctor_id for doctors | 401 missing or expired session | FR-1, FR-2 |
| Sign out | `DELETE /sessions/current` | Signed-in users | — | 204, session ended | 401 | FR-1 |
| Request reset | `POST /password-resets` | Public | email | Same confirmation for every email. Active users receive a link that works once within 30 minutes. | 400 | FR-1 |
| Reset password | `POST /password-resets/confirm` | Public | reset_token, new_password | Confirmation. Ends all the user’s sessions. | 400 invalid or expired token | FR-1 |
| List staff | `GET /staff` | Admin | — | user_id, name, email, role, active, and doctor_id and room for doctors | 403 | FR-3 |
| Add staff | `POST /staff` | Admin | name, email, password, role. Doctors also need room and slot_minutes | 201, same fields as List staff | 400 missing room or slot_minutes, 409 email taken | FR-3 |
| Edit or deactivate staff | `PATCH /staff/{user_id}` | Admin | Any of name, email, role, room and active | Same fields as List staff | 400, 404, 409 email taken or change not allowed | FR-3 |
| View weekly hours | `GET /doctors/{doctor_id}/schedule` | Admin | — | slot_minutes and working periods | 404 | FR-4 |
| Set weekly hours | `PUT /doctors/{doctor_id}/schedule` | Admin | slot_minutes and periods with weekday, start_time, end_time | Saved schedule. Gaps are breaks. | 400 overlapping periods | FR-4 |

Create the first admin with the setup command in the [backend README](../../backend/README.md), because only an admin can add staff. Admins cannot deactivate themselves or give up their own admin role. A role cannot change to or from Doctor, because bookings and queues depend on the doctor record. Deactivating an account ends its sessions immediately.

## Booking and queue actions

A ticket response contains `ticket_id`, `number` and `state`. The server applies the [queue rules](../03-requirements/business-rules.md) and rejects invalid [state changes](../04-system-analysis/state-diagrams/README.md) with `409`. It saves each change and its [event](database-design.md) together, recording who acted, when and any reason (FR-16).

| Operation | Method and path | Allowed roles | Request | Response | Errors | Requirement IDs |
| --- | --- | --- | --- | --- | --- | --- |
| List doctors | `GET /doctors` | Patient, Receptionist, Admin | — | doctor_id, name per doctor | 403 | FR-4, FR-6 |
| Find free slots | `GET /doctors/{doctor_id}/slots` | Patient | date query | Available slot times | 400, 404 | FR-6 |
| Book | `POST /appointments` | Patient | doctor_id, slot_time | 201, Booked ticket | 409 slot taken | FR-7, FR-8 |
| Cancel | `POST /tickets/{ticket_id}/cancel` | Patient (Booked), Receptionist (Waiting) | — | Cancelled ticket, frees any slot | 403, 409 | FR-7, FR-14 |
| Check in | `POST /tickets/{ticket_id}/check-in` | Receptionist | — | Waiting ticket | 409 no longer booked | FR-9 |
| Add walk-in | `POST /walk-ins` | Receptionist | doctor_id, name, optional phone | 201, Waiting ticket without an account | 400, 404 | FR-10 |
| Mark urgent | `POST /tickets/{ticket_id}/urgent` | Receptionist | reason | Ticket with `urgent: true` | 400 missing reason | FR-15, FR-16 |
| Call next | `POST /queue/call-next` | Doctor | — | Called ticket or 204 if empty | 403 | FR-12, FR-13, NFR-2 |
| Record missed call | `POST /tickets/{ticket_id}/missed-call` | Receptionist | — | Waiting after the first miss, No-show after the second | 409 before call timeout | FR-14, QR-6, QR-7 |
| Start visit | `POST /tickets/{ticket_id}/start` | Doctor | — | Ticket in **With doctor** state | 409 | FR-13 |
| Finish visit | `POST /tickets/{ticket_id}/finish` | Doctor | — | Completed ticket | 409 | FR-13 |

Only one booking can claim a slot. **Call next** locks the signed-in doctor’s queue to prevent duplicate calls ([SRS tests AT-5 and AT-7](../03-requirements/srs.md)).

If a patient misses the check-in deadline, the server marks the ticket as **No-show** (QR-8). A later arrival gets a new walk-in ticket.

## Live views

Load each view with GET. Append `/events` to the same path for [Server-Sent Events](architecture.md). After each saved queue change, the server recalculates waits and sends the updated views. Repeat the GET after reconnecting (FR-17, NFR-3).

| GET path | Event | Recipients | Visible fields | Requirement IDs |
| --- | --- | --- | --- | --- |
| `/me/tickets` | `tickets` | Patient | Own tickets, doctor_id, slot_time if booked, position and estimated `minutes` while waiting | FR-17, FR-20, FR-21 |
| `/doctors/{doctor_id}/queue` | `queue` | Receptionist, assigned doctor | Today’s tickets, patient name, slot_time, urgent, missed_calls and position while waiting | FR-12, FR-17 |
| `/display` | `calls` | Public screen | Only `number` and `room` for tickets in the Called state | FR-18, NFR-6 |

## Later options

| Operation | Method and path | Allowed roles | Request | Response | Errors | Requirement IDs |
| --- | --- | --- | --- | --- | --- | --- |
| Set time limit | `PUT /settings/{name}` | Admin | value_minutes | Saved setting | 400, 404 | FR-5 |
| Transfer waiting ticket | `POST /tickets/{ticket_id}/transfer` | Receptionist | New doctor_id | Ticket and new doctor_id | 404, 409 | FR-19 |
| View report | `GET /reports` | Admin | doctor_id, from, to queries | Average wait, no-show rate, patients seen and [mean absolute wait error](../02-research/literature-review.md) | 400 invalid dates | FR-22, FR-23 |

The [project plan](../01-project-initiation/project-plan.md) defers QR check-in (FR-11) and email or SMS alerts (FR-24) until the [demo use cases](../04-system-analysis/use-cases/README.md) pass.
