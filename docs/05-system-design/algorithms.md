# Clinic Queue System — Algorithms

Each doctor has a separate daily queue. The [time limits](data-dictionary.md) below are proposed defaults awaiting clinic confirmation.

## Queue ordering

Check-in sets `checked_in_at` and moves the ticket to **Waiting**. The [business rules](../03-requirements/business-rules.md) determine its `priority_time`.

| Situation | Action | Example |
| --- | --- | --- |
| Early or up to 10 minutes late (QR-1) | Use the slot time. | A checks in at 09:45 for 10:00. A’s priority is 10:00. |
| Walk-in (QR-2) | Use check-in time. | B arrives at 09:50. At 09:55, B goes before A if both have equal urgency. |
| Over 10 but under 30 minutes late (QR-3) | Use check-in time. | A 10:00 booking arriving at 10:15 follows a 10:05 walk-in of equal urgency. |
| Urgent (QR-5) | Reject a blank reason. Otherwise, log the reason and set `urgent` without changing the priority time. | An urgent third ticket moves ahead of two routine tickets. |
| First call unanswered for 3 minutes (QR-6) | Set `missed_calls = 1`. Return to **Waiting** with `priority_time = called_at`. | Called at 10:05, requeued at 10:08 with priority 10:05. |
| Second missed call (QR-7) | Set `missed_calls = 2` and mark **No-show**. | A second call at 10:12 goes unanswered until 10:15. |
| Still **Booked** 30 minutes after the slot (QR-8) | Automatically mark **No-show**. Register later arrivals as walk-ins. | A 10:00 booking expires at 10:30. |

Run [Call next](api-specification.md) in one [database transaction](database-design.md) to prevent duplicate calls. Apply the tie-breakers in order (QR-4).

```text
Lock the doctor’s daily queue
Select only Waiting tickets for that doctor and date
Sort by urgent first, earliest priority_time, appointments first, lowest number
If empty, return 204
Mark the first ticket Called, set called_at to now and log the change
Return the called ticket
```

## Wait estimates

After each queue change, number the sorted **Waiting** tickets from 1 and recalculate their waits (FR-20, FR-21). Exclude bookings that have yet to check in. This draft counts a **Called** patient as ahead until the consultation starts.

```text
history = this doctor’s 10 most recent completed visits, or all if fewer
If history has fewer than 3 visits, average = slot_minutes
Otherwise, average = mean of (finished_at − started_at) in minutes
remaining = max(0, average − minutes elapsed in the current visit), or 0 if idle
ahead = (position − 1) + count of Called tickets for this doctor today
estimated minutes = remaining + (ahead × average)
```

**[AT-9](../03-requirements/srs.md)** With a 12-minute average, 5 minutes elapsed and 2 patients ahead, the estimated wait is `(12 − 5) + (2 × 12) = 31 minutes`.

Save each estimate with its calculation time and [send live updates](architecture.md). To [check accuracy](../02-research/literature-review.md), compare the check-in estimate with the time from check-in to consultation start, separately for bookings and walk-ins.
