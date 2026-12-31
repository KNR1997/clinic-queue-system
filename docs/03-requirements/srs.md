# Clinic queue system: software requirements specification

Dec 27, 2026 · @Someone

## 1. Introduction

The system gives patients at a small clinic a live queue position and an estimated wait, and gives staff one fair queue for both appointments and walk-ins.

### 1.1 Problem

Patients cannot see how long they will wait, and mixing walk-ins with appointments makes the order hard to predict or explain. This is a working assumption until the clinic interview confirms it (section 8).

### 1.2 Scope

- **In scope:** booking, check-in, walk-ins, queue management, wait estimates, a waiting room screen, doctor schedules and basic reports for one clinic with several doctors.
- **Out of scope:** payments, medical records, prescriptions, video consultations and automated triage. Staff decide urgency; the system only records it.

### 1.3 Terms

| Term | Meaning |
| --- | --- |
| Ticket | One patient’s place in one doctor’s queue on one day |
| Slot time | The start time of a booked appointment |
| Priority time | The time used to order waiting tickets (section 3) |
| Grace period | How late a booked patient can check in and still keep their slot time |

## 2. Overall description

The product is a web application with four signed-in roles and one public display.

### 2.1 Users

| User | Main goal | Typical device |
| --- | --- | --- |
| Patient | Book, then know when to be ready | Phone |
| Receptionist | Check patients in and keep the queue moving | Desktop |
| Doctor | Call the next patient and record start and finish | Desktop or tablet |
| Admin | Manage staff, schedules and settings, and read reports | Desktop |
| Waiting room screen | Show called ticket numbers, with no sign-in details visible | TV or monitor |

### 2.2 Assumptions to confirm

- The team has 4 people and about 14 weeks.
- The clinic has one location and a reliable internet connection.
- Each doctor has a separate queue.
- Patients without a phone can be served entirely through the receptionist.
- Development, testing and the demo use invented patient data only.

## 3. Queue rules

Each doctor’s waiting tickets are served in priority time order, except that tickets staff mark urgent go first. The minute values below are proposed defaults that an admin can change.

| Rule | Situation | What the system does |
| --- | --- | --- |
| QR-1 | Appointment, on time or early | Priority time = slot time |
| QR-2 | Walk-in | Priority time = check-in time |
| QR-3 | Appointment, more than 10 minutes late | Priority time = check-in time, the same as a walk-in |
| QR-4 | Two equal priority times | Appointment first, then the lower ticket number |
| QR-5 | Marked urgent by staff | Goes ahead of all non-urgent tickets; several urgent tickets keep priority time order |
| QR-6 | First missed call, after 3 minutes | Returns to waiting; priority time = time of the missed call |
| QR-7 | Second missed call | Becomes a no-show |
| QR-8 | Booked, not checked in 30 minutes after the slot | Becomes a no-show; if the patient arrives later, staff add them as a walk-in |

![Diagram: Every ticket ends as completed, cancelled or no-show (Ticket states · 7 states, 3 endings)](images/chart-7b1cea06840fd612.png)

*The text below describes the image above and may be incomplete or inexact.*

+ Booked
+ Waiting
+ Called
+ With doctor
+ Completed (highlighted)
+ Cancelled
+ No-show
+ walk-in joins
+ Booked → Waiting: check in
+ Waiting → Called: call next
+ Called → With doctor: start
+ With doctor → Completed: finish
+ walk-in joins → Waiting
+ Called → Waiting: first missed call
+ Waiting → Cancelled: cancel
+ Called → No-show: second missed call
+ Booked → Cancelled: cancel
+ Booked → No-show: not checked in 30 min after slot

A ticket can only move along these arrows; the system rejects any other change.

## 4. Functional requirements

The Must items form the smallest version worth demonstrating: a patient can go from booking to a completed consultation.

### 4.1 Accounts and administration

| ID | The system shall | Priority |
| --- | --- | --- |
| FR-1 | Let patients register, sign in and reset their password | Must |
| FR-2 | Limit each role to its own screens and actions | Must |
| FR-3 | Let an admin add, edit and deactivate staff accounts | Must |
| FR-4 | Let an admin set each doctor’s working hours, breaks and slot length | Must |
| FR-5 | Let an admin change the time limits in section 3 | Should |

### 4.2 Booking and check-in

| ID | The system shall | Priority |
| --- | --- | --- |
| FR-6 | Show patients the free slots for a chosen doctor and day | Must |
| FR-7 | Let a patient book or cancel an appointment | Must |
| FR-8 | Prevent two bookings for the same doctor and slot | Must |
| FR-9 | Let a receptionist check in a booked patient | Must |
| FR-10 | Let a receptionist add a walk-in who has no account | Must |
| FR-11 | Let a patient check in by scanning a QR code at the clinic | Could |

### 4.3 Queue

| ID | The system shall | Priority |
| --- | --- | --- |
| FR-12 | Order each queue by the rules in section 3 | Must |
| FR-13 | Let a doctor call the next patient, then start and finish the consultation | Must |
| FR-14 | Let staff record a missed call or cancel a ticket | Must |
| FR-15 | Let staff mark a ticket urgent only after entering a reason | Must |
| FR-16 | Record who made each queue change, when, and any reason given | Must |
| FR-17 | Update every open queue view without a page refresh | Must |
| FR-18 | Show called ticket numbers and rooms on the waiting room screen, never names | Must |
| FR-19 | Let a receptionist move a waiting ticket to another doctor | Should |

### 4.4 Wait estimates, alerts and reports

| ID | The system shall | Priority |
| --- | --- | --- |
| FR-20 | Show a waiting patient their position and estimated wait | Must |
| FR-21 | Recalculate estimates whenever the queue changes | Must |
| FR-22 | Report average wait, no-show rate and patients seen, by doctor and date range | Should |
| FR-23 | Report the average gap between estimated and actual waits | Should |
| FR-24 | Alert a patient by email or SMS when they are nearly next | Could |

**Baseline estimate for FR-20:** time left in the current consultation + (patients ahead × average consultation length). The average uses the doctor’s last 10 completed consultations, or the slot length until 3 are complete. Time left is never below zero. The baseline ignores booked patients who have not checked in, so test how much error that causes before trying a more complex method.

## 5. Non-functional requirements

Each target is measurable so the team can test it. The numbers are proposals to agree with your supervisor.

| ID | Area | Target | How to test |
| --- | --- | --- | --- |
| NFR-1 | Speed | 95% of queue changes appear on other open screens within 2 seconds | Timed test with 50 connected users |
| NFR-2 | Concurrency | Simultaneous “call next” requests never call the same ticket twice | 100 automated runs with parallel requests |
| NFR-3 | Recovery | After a lost connection, a screen shows the current queue within 5 seconds of reconnecting | Disconnect and reconnect during a demo queue |
| NFR-4 | Security | Passwords are stored as salted hashes and all traffic uses HTTPS | Code review and deployment check |
| NFR-5 | Access control | Every restricted action is checked on the server, not only hidden on screen | Automated requests from each wrong role |
| NFR-6 | Privacy | Patients see only their own ticket; the public screen shows no personal data | Role tests and screen review |
| NFR-7 | Usability | 4 of 5 first-time testers can book without help within 3 minutes | Observed user test |
| NFR-8 | Accessibility | Patient screens meet WCAG 2.2 level AA | Automated scan plus manual checks, including keyboard-only use |

## 6. Data requirements

The system stores only what it needs to run the queue. It does not ask for symptoms or a reason for the visit.

| Entity | Key data | Links and constraints |
| --- | --- | --- |
| User | Name, email, password hash, role, active flag | Email is unique |
| Patient | Name, phone number | Linked user is optional, so walk-ins need no account |
| Doctor | Room, slot length | Belongs to one user |
| Schedule | Weekday, start, end, breaks | Belongs to one doctor; hours cannot overlap |
| Appointment | Slot time | One patient, one doctor and one ticket; one active booking per doctor and slot |
| Ticket | Number, state, urgent flag, missed calls, and times for priority, check-in, call, start and finish | One patient and one doctor; appointment is optional; number is unique per day |
| Wait estimate | Estimated minutes, time calculated | Belongs to one ticket; needed for FR-23 |
| Queue event | Action, reason, time | One ticket and the user or system process that acted; cannot be edited |
| Setting | Name, value | Holds the time limits in section 3 |

A ticket is created when an appointment is booked or a walk-in is added. Its state is the only record of progress, so an appointment has no separate status to fall out of step.

## 7. Use cases and acceptance tests

### 7.1 UC-1: Booked patient is seen

1. The patient books a free slot.
2. The receptionist checks the patient in on arrival.
3. The patient sees their position and estimated wait.
4. The doctor calls the ticket, and its number appears on the waiting room screen.
5. The doctor starts and then finishes the consultation.

### 7.2 UC-2: Urgent walk-in joins a busy queue

1. The receptionist adds the walk-in and marks the ticket urgent with a reason.
2. The system moves the ticket ahead of non-urgent patients.
3. Other patients see their new position and estimate.
4. The system records who made the change and why.

### 7.3 Acceptance tests

| ID | Given | When | Then | Covers |
| --- | --- | --- | --- | --- |
| AT-1 | A 10:00 appointment and a 09:50 walk-in are both waiting | The doctor calls next at 09:55 | The walk-in is called | QR-1, QR-2 |
| AT-2 | A 10:00 appointment checks in at 10:15 and a 10:05 walk-in is waiting | The doctor calls next | The walk-in is called | QR-3 |
| AT-3 | Three non-urgent patients are waiting | Staff mark the third urgent with a reason | That patient becomes first and the event is recorded | FR-15, FR-16 |
| AT-4 | Staff open the urgent form | They submit it without a reason | The change is rejected | FR-15 |
| AT-5 | One patient is waiting | Two “call next” requests arrive together | One succeeds; the other reports an empty queue | NFR-2 |
| AT-6 | A ticket has one missed call | It misses a second call | It becomes a no-show and leaves the queue | QR-7 |
| AT-7 | Two patients view the same free slot | Both try to book it | One booking succeeds; the other is asked to choose again | FR-8 |
| AT-8 | A patient is signed in | They request another patient’s ticket | Access is denied | NFR-5, NFR-6 |
| AT-9 | The average consultation is 12 minutes, the current one has run 5, and 2 patients are ahead | The patient opens their ticket | The estimate is 31 minutes | FR-20 |

## 8. Open questions

The clinic’s answers can change the queue rules, so settle them before designing the database.

### 8.1 For the clinic receptionist

- [ ] What goes wrong most often on a busy day?
- [ ] How do you decide between a walk-in and an appointment today?
- [ ] What happens when a patient is late or misses their call?
- [ ] Who decides that a patient is urgent?
- [ ] Do patients wait for a specific doctor or for any free doctor?
- [ ] How long does a typical consultation take, and how much does it vary?

### 8.2 For the course supervisor

- [ ] Is there a required SRS template or standard?
- [ ] What does the marking rubric reward most?
- [ ] What are the rules on using AI tools, and how should the team declare it?
- [ ] Is ethics approval needed to interview clinic staff or run user tests?
- [ ] Which privacy laws should the report discuss?
