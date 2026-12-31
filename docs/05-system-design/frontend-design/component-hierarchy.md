# Clinic Queue System — Frontend Component Hierarchy

This draft shows how the [React pages](architecture.md) fit together for the [demo stories US-01 to US-13](../../03-requirements/user-stories.md). Arrows point from parent to child. Green boxes mark components that several pages reuse.

![React component tree showing the account and waiting room pages, four signed-in dashboards and their shared controls.](component-hierarchy.svg)

`SessionProvider` shares the signed-in role and doctor ID through React Context. `AppRoutes` uses React Router to [select a page](routing-and-navigation.md). `RoleGate` checks the role before rendering a dashboard. FastAPI enforces [permissions and ticket ownership](../api-specification.md) on every request.

## What each page renders

| Page | Behaviour from the [wireframes](../ui-ux/README.md) |
| --- | --- |
| `AuthPage` | Show the sign-in, registration or password reset form. |
| `PatientDashboard` | Let patients book a slot and view their own tickets. Each `TicketCard` offers cancellation while **Booked** and shows position and estimated wait while **Waiting**. |
| `ReceptionistDashboard` | Select a doctor and add walk-ins. `ReceptionActions` handles check-in, missed calls and cancellations. Marking a ticket urgent opens `UrgencyDialog` and requires a reason. |
| `DoctorDashboard` | Show the doctor’s own queue. `ConsultationControls` switches between **Call next**, **Start visit** and **Finish visit**. |
| `AdminDashboard` | Manage staff accounts, roles, working hours, breaks and slot lengths. |
| `WaitingRoomPage` | Render `CalledTicketBoard` using only the ticket number and room from [PublicCall](../backend-design/class-diagram.md). |

## Shared components

- `DoctorSelector` lets patients choose a doctor to book, receptionists choose a queue and administrators choose a schedule to edit.
- `QueueTable` displays the queue the receptionist or doctor can access. Each dashboard provides its own controls.
- `ConnectionStatus` shows “Reconnecting…” when a live page loses its connection. The page gets this state from the `useLiveView` hook that manages [live updates](../backend-design/sequence-diagrams.md#8-refresh-the-live-screens).
