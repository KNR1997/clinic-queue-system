# Clinic Queue System — Competitor Analysis

We compared two queue systems with the [proposed clinic workflow](../01-project-initiation/project-proposal.md) using vendor documentation reviewed on 27 December 2026.

| Feature | Waitwhile | Qminder | Proposed clinic system |
| --- | --- | --- | --- |
| Appointments and walk-ins | [Bookings can join the queue](https://help.waitwhile.com/en/articles/10134631-automation-how-to-move-bookings-to-the-waitlist) before the appointment or on arrival. | [Checked-in appointments](https://help.qminder.com/serve-appointment-visitors-in-service-view) go to the front of the queue. | Each doctor’s queue uses appointment times for bookings and check-in times for walk-ins. |
| Late arrivals | A [delay tag](https://help.waitwhile.com/en/articles/9957322-managing-customer-flows-with-states-and-tags-in-waitwhile) alerts staff without changing the booking status. | Staff can [fit late arrivals](https://www.qminder.com/solutions/appointment-scheduling-software/) into available gaps. | Patients over 10 minutes late receive walk-in priority. |
| Wait estimates | The [status page](https://help.waitwhile.com/en/articles/9949637-the-customer-status-page-real-time-updates-for-your-customers) updates as the queue moves. | The [visitor website](https://help.qminder.com/visitor-website-overview) uses the day’s average wait so far. | Estimates use the current consultation’s remaining time, patients ahead and the doctor’s average consultation length. |
| Public display | The [display](https://help.waitwhile.com/en/articles/10073094-public-displays) can show ticket numbers. | [Qminder TV](https://help.qminder.com/qminder-on-waitlist-tv) shows first names and last initials. | Only called ticket numbers and rooms appear. |

## What this means for the clinic

Waitwhile’s ticket option fits the [SRS privacy requirement](../03-requirements/srs.md). Qminder TV’s use of names conflicts with it.

During [weeks 1–2](../01-project-initiation/project-plan.md), use the [interview scenario](existing-system-analysis.md) to ask staff who goes first. Then ask how they would handle a patient arriving 15 minutes late. In the [prototype](../01-project-initiation/feasibility-study.md), compare waits and prediction errors separately for booked patients and walk-ins, as the [literature review](literature-review.md) recommends.
