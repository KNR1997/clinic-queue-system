# Clinic Queue System — Frontend API Integration

**Draft.** [React pages](component-hierarchy.md) call custom hooks that manage loading, pending actions and errors. The hooks use one [TypeScript client](architecture.md) to reach FastAPI under `/api` on the [same HTTPS site](../backend-design/deployment-diagram.md).

## How a booking works

When a patient confirms a slot, `useBooking` prevents repeat submissions while `bookAppointment` sends `POST /api/appointments`. The client sends the slot time exactly as received from the availability request. The proposed [TypeScript](../technology-stack.md) types describe the request and successful response.

```ts
type BookingRequest = { doctor_id: number; slot_time: string }
type BookedTicket = { ticket_id: number; number: number; state: "Booked" }
```

![The booking form calls useBooking. The client posts the appointment to FastAPI. A 201 response confirms the booking. A 409 response refreshes the available times.](api-integration.svg)

- **Booking saved (`201`)** — Show the returned ticket number. Let `useLiveView` replace the [ticket list](state-management.md#keeping-screens-current) so the booking appears only once.
- **Slot taken (`409`)** — Keep the doctor and date, clear the selected time and reload the slots. This covers the [competing bookings test AT-7](../backend-design/sequence-diagrams.md#2-book-an-appointment).

## Requests by screen

Paths below omit `/api`. The [API specification](../api-specification.md) defines request fields, roles and responses. `DoctorSelector` loads `GET /doctors`. Ticket actions use `POST /tickets/{ticket_id}/{action}` with the [internal ticket ID](../data-dictionary.md#tickets-and-appointments).

| React component | Requests and actions | Live GET path → event |
| --- | --- | --- |
| `AuthPage` | Register with `POST /patients` or sign in with `POST /sessions`. Request and confirm a reset with `POST /password-resets` and `POST /password-resets/confirm`. | — |
| `SessionProvider` | Keep the role and any `doctor_id` returned at sign-in. Restore them after a reload with `GET /sessions/current`. Sign out with `DELETE /sessions/current`. | — |
| `PatientDashboard` | Send the date with `GET /doctors/{doctor_id}/slots`. Book with `POST /appointments` or use `cancel` on a booked ticket. | `/me/tickets` → `tickets` |
| `ReceptionistDashboard` | Select a doctor. Use `POST /walk-ins` or the `check-in`, `urgent`, `missed-call` and `cancel` actions. | `/doctors/{doctor_id}/queue` → `queue` |
| `DoctorDashboard` | Use the signed-in doctor’s ID for the queue. Send `POST /queue/call-next` or use `start` and `finish`. | `/doctors/{doctor_id}/queue` → `queue` |
| `AdminDashboard` | List and add staff with GET and POST on `/staff`. Edit with `PATCH /staff/{user_id}`. Use GET and PUT on `/doctors/{doctor_id}/schedule`. | — |
| `WaitingRoomPage` | Show only `number` and `room` from each [public call](../backend-design/class-diagram.md). | `/display` → `calls` |

## Shared client behaviour

- **HTTP.** Use the shared `axios` client, which sends JSON and the browser’s session cookie. Show the `detail` message from a failed request. A `204` has no body. For [Call next](../backend-design/sequence-diagrams.md#5-call-the-next-patient) it means “No patients waiting.” For sign-out it confirms the session ended.
- **Access.** FastAPI checks permissions and ticket ownership. On a sign-in `401`, keep the form open. If a protected request returns `401`, clear private data and return to sign-in. On `403`, clear the restricted view and show “Access denied”. After a reload, use the [session lookup](routing-and-navigation.md#opening-a-saved-link) to restore access.
- **Recovery.** Show input errors for `400`. Refresh the affected list for missing records (`404`) or outdated tickets (`409`). Offer a retry when a read fails due to a network or server error. If a write times out, check whether the change took effect before resubmitting.
- **Live updates.** `useLiveView` loads the [authorized view](../api-specification.md#live-views) with GET, then uses `EventSource` to receive Server-Sent Events at the same path plus `/events`. Each named event replaces the view. Repeat the GET on connection and reconnection. Close the stream when switching views, losing access or signing out.
