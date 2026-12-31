# Clinic Queue System — UI/UX Design

These draft wireframes follow the [demo use cases](../../04-system-analysis/use-cases/README.md). They use fictional data. A working prototype and usability findings are still pending.

## Patient and waiting room

![A patient books the 10:00 slot, sees ticket 42 in third place with an estimated 31-minute wait after check-in, then sees ticket 42 called to room 3.](patient-flow.svg)

| Screen | Main actions and feedback |
| --- | --- |
| Booking · US-01 to US-03 | Register, sign in or reset a password. Choose a doctor, date and time, then confirm. If someone takes the slot, keep the doctor and date selected and refresh the available times. |
| My ticket · US-04 | Show only the patient’s own ticket. Before check-in, offer **Cancel booking** and direct the patient to reception. After check-in, show their live position and [estimated wait](../algorithms.md) while waiting. |
| Waiting room · US-05 | Show only called ticket numbers and rooms in large, high-contrast text. Remove each number when its ticket leaves the [Called state](../../04-system-analysis/state-diagrams/README.md). |

## Staff

![Reception checks in arrivals or adds walk-ins, the doctor calls the next waiting ticket, and the administrator sets working periods and slot length.](staff-screens.svg)

| Role and [user stories](../../03-requirements/user-stories.md) | Main actions and feedback |
| --- | --- |
| Receptionist · US-06 to US-09 | Select a doctor, check in a booking or add a walk-in without an account. Require a reason for urgent priority. Enable **Missed call** after the [timeout](../../03-requirements/business-rules.md) and confirm cancellations. |
| Doctor · US-10 to US-11 | Show only the doctor’s queue. Change the main action from **Call next** to **Start visit** to **Finish visit**. When the queue is empty, show “No patients waiting.” |
| Administrator · US-12 to US-13 | Add, edit or deactivate staff accounts and assign roles. Set hours, breaks and slot length. Highlight overlapping periods before saving. |

## Feedback and usability checks

- Show “Reconnecting…” if [live updates](../architecture.md) stop. Refresh the [authorized view](../api-specification.md) within 5 seconds of reconnecting.
- Target [WCAG 2.2 AA](../../03-requirements/srs.md) on patient screens. Label fields, show errors in text, keep keyboard focus visible and announce ticket updates without moving focus. Check keyboard use, contrast and zoom alongside an automated scan.
- Test the [booking target](../../01-project-initiation/project-proposal.md) with five first-time users. At least four should book without help within three minutes. Record observations by role in [test results](../../07-testing/test-results.md).
