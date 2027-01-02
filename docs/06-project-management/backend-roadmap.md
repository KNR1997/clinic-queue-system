# Backend roadmap

This is the working order for building the backend. The [project plan](../01-project-initiation/project-plan.md) sets the weekly milestones, the [SRS](../03-requirements/srs.md) defines the requirements and the [open design issues](open-issues.md) need decisions along the way.

Only Accounts has been broken down in detail. The features listed for later sections are a proposal. Review them when each section starts.

## Sections

| # | Section | Status | Requirements | Decide first |
| --- | --- | --- | --- | --- |
| 0 | Project skeleton | Done | None | None |
| 1 | Accounts | Done | FR-1, FR-2, FR-3 | None |
| 2 | Schedules | Next | FR-4, FR-6 | OI-3 |
| 3 | Booking | Later | FR-7, FR-8 and the event log for FR-16 | OI-4 |
| 4 | Queue rules and Call next | Later | FR-12, FR-20 calculation, Call next in FR-13, NFR-2 | OI-2 |
| 5 | Check-in and consultations | Later | FR-9, FR-10, rest of FR-13, FR-14, FR-15, FR-16 | OI-1, OI-5 |
| 6 | Live views and wait estimates | Later | FR-17, FR-18, FR-20, FR-21, NFR-1, NFR-3 | OI-6 |
| 7 | Automatic no-shows and final testing | Later | QR-8, all acceptance tests | OI-7 |

## Features in each section

**1. Accounts**

- [x] Patient registration
- [x] Sign in and sign out
- [x] Role permissions
- [x] Staff management
- [x] Password reset by email

**2. Schedules**

- [ ] List doctors
- [ ] Set and view weekly hours, breaks and slot length
- [ ] Record days off (depends on OI-3)
- [ ] Find free slots, leaving out booked ones once Booking exists

**3. Booking**

- [ ] Book a slot, which creates the appointment, ticket and first event together
- [ ] Prevent double bookings (AT-7)
- [ ] Cancel a booking and free the slot

**4. Queue rules and Call next**

- [ ] Queue ordering as plain Python functions (AT-1, AT-2 and the ordering in AT-3)
- [ ] Wait calculation as a plain Python function (AT-9)
- [ ] Call next, with a lock that prevents duplicate calls (AT-5)
- [ ] Small live update prototype with 50 connections

**5. Check-in and consultations**

- [ ] Check in a booked patient
- [ ] Add a walk-in
- [ ] Mark a ticket urgent with a reason (AT-3, AT-4)
- [ ] Start and finish a consultation
- [ ] Record missed calls (AT-6) and cancel waiting tickets

**6. Live views and wait estimates**

- [ ] Patient's own tickets (AT-8), the staff queue and the waiting room screen
- [ ] Live updates and recovery after reconnecting
- [ ] Save and show wait estimates

**7. Automatic no-shows and final testing**

- [ ] Mark missed bookings as no-shows
- [ ] Apply the closing time rule (depends on OI-7)
- [ ] Run all acceptance tests and the 50-user test

## Order change to keep in mind

Queue ordering, duplicate calls and live updates are the riskiest parts. They were meant to be tested before Accounts, in weeks 3 and 4 of the project plan, but the team built Accounts first. They are still untested. The ordering and wait functions need no database, so they can be built at any time.

## After the required features

- **Should have:** change time limits (FR-5), transfer tickets (FR-19), reports (FR-22, FR-23).
- **Could have:** QR check-in (FR-11), email or SMS alerts (FR-24).
- **Before real clinic use:** limits on repeated sign-in and reset attempts, and an email provider with a login and encryption.

## How we build each feature

1. Explain the rules and settle any open issue it depends on.
2. Build only that feature, with its tests.
3. Update the affected design documents.
4. Review the code, commit it and tick it off here.
