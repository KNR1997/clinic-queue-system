# Clinic Queue System — Project Plan

The goal is to demonstrate a complete clinic visit from booking to consultation using fictional patient data. This plan assumes four team members and 14 weeks, as outlined in the [feasibility study](feasibility-study.md).

| Weeks | Milestone | Completion criteria |
| --- | --- | --- |
| 1–2 | Confirm requirements | Review queue rules with clinic staff, update the [SRS](../03-requirements/srs.md) and check display and hosting availability. |
| 3–4 | Prototype and design | Test live updates and simultaneous calls for the same ticket. Document the screen layouts and database design. |
| 5–6 | Accounts and booking | Administrators can manage staff and schedules. Patients can book or cancel appointments. The system prevents double bookings. |
| 7–8 | Check-in and consultations | Staff can check in patients, add walk-ins and record urgent cases. Doctors can call the next ticket and complete a visit. |
| 9–10 | Live queue | Patients see updated positions and wait estimates. The public screen shows only called ticket numbers and rooms. |
| 11–12 | Testing and fixes | Run the SRS acceptance tests, check the usability and speed targets in the [project proposal](project-proposal.md) and retest fixes. |
| 13–14 | Final delivery | Finish the report and user guide, rehearse the demonstration and present the working system. |

At the start of each [sprint](../06-project-management/sprints/), assign an owner to each task. Update tests and documentation as work progresses. Defer QR check-in and notifications until the required features pass testing.
