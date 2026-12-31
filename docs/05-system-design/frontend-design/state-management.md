# Clinic Queue System — Frontend State Management

**Draft.** In the [React and TypeScript](../technology-stack.md) demo, each page manages its own data. Only the session is shared across pages. FastAPI applies the [queue rules](../../03-requirements/business-rules.md) and determines ticket states, positions and estimated waits.

## Where state lives

| State | Owner | Example |
| --- | --- | --- |
| Session | `SessionProvider` through React Context | `RoleGate` reads the sign-in status and role. `DoctorDashboard` uses the session’s `doctor_id` to load the doctor’s queue. |
| Form and page inputs | `useState` in the form or its parent page | `BookingForm` keeps the date and slot. `ReceptionistDashboard` shares the selected doctor with its queue and walk-in form. |
| Requests | Custom hooks on the page | Load slots, staff or schedules. Track loading, errors and pending saves. Offer a retry if loading fails. Refresh the affected list after a save. |
| Live data | One `useLiveView` per active view | Hold the latest authorized data and connection status. Pass them to [child components](component-hierarchy.md) as props. |
| Available actions | Components derive these from the current ticket | `TicketCard` offers cancellation while **Booked** and shows position and wait while **Waiting**. |

The browser sends the session cookie. Keep patient and queue data in React memory only. Restoring the role after a reload depends on the [proposed session lookup](routing-and-navigation.md#opening-a-saved-link).

## Example — Start visit

The doctor selects **Start visit** for ticket 42. React disables the button while `POST /api/tickets/{ticket_id}/start` is pending. The request uses the [ticket ID](../data-dictionary.md), which is separate from the public number 42.

![FastAPI saves ticket 42 as With doctor. The staff queue and patient ticket update, and the public display removes number 42.](state-management.svg)

React waits for [server confirmation](../backend-design/sequence-diagrams.md#6-complete-a-visit-or-record-a-missed-call) before changing the controls to **Finish visit**. Each screen receives its own [live update](../backend-design/sequence-diagrams.md#8-refresh-the-live-screens). The waiting room receives only called numbers and rooms, so replacing its list removes 42.

## Keeping screens current

- **Load and update.** `useLiveView` loads the [view](architecture.md#live-updates) with GET, then appends `/events` to its path to open the [Server-Sent Events stream](../api-specification.md#live-views). Each event replaces the view. Announce ticket changes without moving keyboard focus.
- **Reconnect.** Show “Reconnecting…” in `ConnectionStatus` during an outage. Repeat the GET when the stream opens or reconnects to catch missed changes. The [recovery target](../../03-requirements/srs.md#5-non-functional-requirements) is five seconds.
- **Change views.** When leaving a page or switching doctors, close the stream, cancel pending reads and clear the old view. Ignore results from a previous view or a GET that started before the latest event.
- **Handle conflicts.** If booking returns `409`, keep the doctor and date, clear the taken slot and [reload available times](../ui-ux/README.md#patient-and-waiting-room).
- **End access.** On sign-out or a protected request returning `401`, close streams, clear private state and [return to sign-in](routing-and-navigation.md#navigation-rules). On `403`, stop updates for the restricted view, clear it and show “Access denied”.
