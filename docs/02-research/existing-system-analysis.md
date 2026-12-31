# Clinic Queue System — Existing System Analysis

The [SRS](../03-requirements/srs.md) and [project proposal](../01-project-initiation/project-proposal.md) assume the clinic serves both booked patients and walk-ins. The workflow below is provisional. The team has yet to record [interview findings](interviews/README.md) from clinic staff.

| Stage | Assumed process | What to confirm with staff |
| --- | --- | --- |
| Booking and arrival | Patients book ahead or arrive without an appointment. A receptionist checks them in. | How are bookings and arrival times recorded? |
| Queue order | Staff decide who goes next. | Does each doctor have a [separate queue](../01-project-initiation/feasibility-study.md)? How do late arrivals and urgent cases affect the order? |
| Waiting | Patients wait until staff call them. | How do patients learn their position and expected wait? What happens if they miss a call? |
| Consultation | The doctor sees the patient and calls the next person when ready. | How do staff track when each visit starts and ends? |

## Potential problems

Staff may find it difficult to explain the order, and patients may be unsure how long they will wait. The [literature review](literature-review.md) highlights how scheduling rules can affect the two groups differently.

## Example for the clinic interview

A patient with a 10:00 appointment checks in at 9:45. A walk-in arrives at 9:50 for the same doctor. Neither case is urgent. If the doctor is free at 9:55, who goes first and why?

Discuss this example in [weeks 1–2](../01-project-initiation/project-plan.md) to check whether the [proposed rules fit clinic practice](../01-project-initiation/risk-register.md).
