# Clinic Queue System — Project Proposal

## Problem

When a clinic serves both booked patients and walk-ins, staff may find it difficult to explain who goes next. Patients may also be unsure how long they will wait. We will interview clinic staff to confirm these concerns and agree on queue rules.

## Proposed solution

We propose a web application for one clinic with several doctors. Each doctor will have one queue for appointments and walk-ins.

- Patients can book or cancel appointments and see their queue position and estimated wait after check-in.
- Receptionists can check patients in and register walk-ins without an account.
- Doctors can call the next patient and record when consultations start and finish.
- Administrators can manage staff accounts and doctors’ schedules.

The waiting room screen will show ticket numbers and rooms without displaying patient names.

Payments, medical records, prescriptions, video consultations and automated triage are outside the project scope.

## Deliverable and success criteria

We will demonstrate a complete visit from booking through the end of a consultation using fictional patient data. We will test the application against two proposed targets from the [software requirements specification](../03-requirements/srs.md).

- At least 4 out of 5 first-time users can book without help within 3 minutes.
- With 50 users connected, at least 95% of queue changes appear on other screens within 2 seconds.
