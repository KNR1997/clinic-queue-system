# Clinic Queue System — Frontend Architecture

**Draft.** One [React.js and TypeScript](../technology-stack.md) single-page application serves the four signed-in roles and the public display. Vite builds the application from [`frontend/`](folder-structure.md). The [demo server](../backend-design/deployment-diagram.md) serves the built files and exposes FastAPI under `/api` on the same site.

```mermaid
flowchart LR
    subgraph Browser[React application]
        R[React Router] --> P[Feature pages]
        P --> C[Shared components]
        P <--> H[Custom hooks]
        H <--> A[API client]
    end
    A <-->|HTTPS and JSON| F[FastAPI]
    F -->|Live events| A
```

## Design decisions

The [component hierarchy](component-hierarchy.md) shows how each page combines shared components with role-specific controls.

| Area | Proposed approach |
| --- | --- |
| Navigation | Use [React Router](routing-and-navigation.md) to open the appropriate [screens](../ui-ux/README.md) after sign-in. The waiting room has a public route. FastAPI checks permissions and ticket ownership on every request. |
| Components | Build screens from Ant Design components and group pages by feature. Patients use a booking form and `TicketCard`. Receptionists and doctors share a `QueueTable` with different controls. Administrators manage staff and schedules. |
| State | The [state management design](state-management.md) keeps form inputs local and shares the signed-in role and doctor ID through React Context. FastAPI determines ticket states, queue order and [wait estimates](../algorithms.md). |
| API access | TanStack Query hooks manage loading, errors and updates. A [shared TypeScript client](api-integration.md) uses `axios` for [API requests](../api-specification.md) with the session cookie and `EventSource` for Server-Sent Events (SSE). |

## Live updates

The proposed `useLiveView` hook loads a view with GET, then appends `/events` to that path to subscribe. Each [authorized update](../backend-design/sequence-diagrams.md#8-refresh-the-live-screens) replaces the current view.

| View | GET path | Data shown |
| --- | --- | --- |
| Patient portal | `/api/me/tickets` | Own tickets, with position and estimated wait while waiting |
| Receptionist and assigned doctor | `/api/doctors/{doctor_id}/queue` | The selected doctor’s daily queue |
| Waiting room | `/api/display` | Only the called ticket number and room from [PublicCall](../backend-design/class-diagram.md) |

- Announce ticket changes to screen readers without moving keyboard focus.
- On a connection loss, show “Reconnecting…” and repeat the GET after reconnecting. The [SRS](../../03-requirements/srs.md#5-non-functional-requirements) targets recovery within 5 seconds.
- Close the stream and clear its data when the user changes views or signs out.

## Example — Call next

When a doctor selects **Call next**, React disables the button while `POST /api/queue/call-next` is pending. On `200`, the screen shows the called ticket and **Start visit**. On `204`, it shows “No patients waiting.” The [backend](../backend-design/sequence-diagrams.md#5-call-the-next-patient) prevents duplicate calls even if two screens submit at once.
