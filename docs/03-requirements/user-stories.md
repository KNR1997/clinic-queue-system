# Clinic Queue System — User Stories

Priorities and tests follow the [SRS](srs.md). Confirm queue rules with [clinic staff](../02-research/interviews/receptionist-questionnaire.md).

## Must have for the [demo](../01-project-initiation/project-plan.md)

| ID | Role | I want to… | So that… | SRS | Acceptance check |
| --- | --- | --- | --- | --- | --- |
| US-01 | Patient | Register, sign in and reset my password | I can manage visits online | FR-1 | Sign in after a reset. |
| US-02 | Patient | Book a free slot with my doctor | I can plan my visit | FR-6, FR-7, FR-8 | Only one booking succeeds per slot (AT-7). |
| US-03 | Patient | Cancel my appointment | Others can use the slot | FR-7 | The slot reopens. |
| US-04 | Patient | Track my position and estimated wait | I know when to be ready | FR-17, FR-20, FR-21 | Check ticket privacy (AT-8), wait calculations (AT-9) and live updates. |
| US-05 | Patient | See my ticket number and room on screen | I can find my room without a phone | FR-18 | The public screen shows no personal details. |
| US-06 | Receptionist | Check in a booked patient | They join their doctor’s queue | FR-9 | The ticket changes from Booked to Waiting. |
| US-07 | Receptionist | Add a walk-in | Patients without accounts can join | FR-10 | No registration is required. |
| US-08 | Receptionist | Mark a ticket urgent with a reason | The patient gets priority | FR-15, FR-16 | Check priority and reject missing reasons (AT-3, AT-4). |
| US-09 | Receptionist | Record missed calls or cancel tickets | The queue stays current | FR-14 | Two missed calls result in a no-show (AT-6). |
| US-10 | Doctor | Call the next patient | I follow the agreed queue order | FR-12, FR-13 | Check booking and walk-in order (AT-1, AT-2) and prevent duplicate calls (AT-5). |
| US-11 | Doctor | Start and finish consultations | Staff know when I’m free | FR-13 | Called → With doctor → Completed. |
| US-12 | Administrator | Manage staff accounts and roles | Access matches each job | FR-2, FR-3 | Block inactive accounts and unauthorized actions. |
| US-13 | Administrator | Set hours, breaks and slot lengths | Patients book available times | FR-4 | Exclude breaks and closed hours. |

For every queue change, record who made it, when and any reason given (FR-16).

## Should have

| ID | Role | I want to… | So that… | SRS | Acceptance check |
| --- | --- | --- | --- | --- | --- |
| US-14 | Administrator | Adjust queue time limits | The rules match clinic policy | FR-5 | A changed grace period affects late check-ins. |
| US-15 | Receptionist | Transfer a waiting ticket | Another doctor can see the patient | FR-19 | The ticket appears only in the new queue. |
| US-16 | Administrator | Review waits, no-shows, patient counts and estimate errors | I can spot delays and inaccurate estimates | FR-22, FR-23 | Check results by doctor and date range. |

## Could have

| ID | Role | I want to… | So that… | SRS | Acceptance check |
| --- | --- | --- | --- | --- | --- |
| US-17 | Patient | Scan a QR code at the clinic | I can check myself in | FR-11 | Scanning moves my booking into the queue. |
| US-18 | Patient | Get an email or text before my turn | I can get ready | FR-24 | The alert arrives when I’m nearly next. |
