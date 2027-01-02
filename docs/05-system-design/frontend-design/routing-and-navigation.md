# Clinic Queue System — Routing and Navigation

These proposed [React Router](architecture.md) paths cover [demo stories US-01 to US-13](../../03-requirements/user-stories.md). Each signed-in role has its own starting page. The waiting room opens directly without signing in.

![Home and dashboard links lead to sign-in or the user's own dashboard. Registration and password reset return to sign-in. The public waiting room opens separately.](routing-and-navigation.svg)

## Browser routes

| Path | [React component](component-hierarchy.md) | Who can open it and what happens |
| --- | --- | --- |
| `/` | `AppRoutes` | Open the signed-in user's dashboard or send them to `/sign-in`. |
| `/sign-in` | `SignInPage` | Patients and staff sign in with `POST /api/sessions`. On success, open their dashboard. On failure, keep the form open and show the error. |
| `/register` | `RegisterPage` | Patients create an account, then return to sign-in. |
| `/reset-password` | `ResetPasswordPage` | Users request a link by email, choose a new password and return to sign-in. The link opens `/reset-password#token=…`. Read the token after `#`, which browsers do not send to the server. |
| `/patient` | `PatientDashboard` | Patients book a slot, cancel a booking or track their own tickets. |
| `/reception` | `ReceptionistDashboard` | Receptionists select a doctor, check in patients, add walk-ins, mark urgent tickets, record missed calls and cancel waiting tickets. |
| `/doctor` | `DoctorDashboard` | Doctors see their own queue, call the next patient and start or finish a visit. |
| `/admin` | — | Open `/admin/staff`. A schedules page will join it under `/admin`. |
| `/admin/staff` | `StaffPage` | Administrators add, edit, deactivate and reactivate staff accounts. |
| `/waiting-room` | `WaitingRoomPage` | Anyone can view the [public feed](../api-specification.md#live-views) from `/api/display`. It shows only called ticket numbers and rooms. |

## Navigation rules

- **Direct links.** `RoleGate` sends signed-out users to `/sign-in` and signed-in users to their own dashboard. A patient opening `/doctor` lands on `/patient` with an access message. FastAPI checks every restricted request. On `403`, show “Access denied” and clear the restricted data.
- **Live changes.** After booking, the patient stays on `/patient`. Check-in updates the ticket in place. When the doctor calls the ticket, [live updates](../backend-design/sequence-diagrams.md#8-refresh-the-live-screens) also refresh `/waiting-room`.
- **Sign-out or expiry.** Sign-out calls `DELETE /api/sessions/current`. On sign-out or a `401` from a protected request, close the live stream, clear the session and private data, then return to `/sign-in`.
- **Unknown path.** Show “Page not found” with a link to `/`.

## Opening a saved link

The [demo server](../backend-design/deployment-diagram.md) should serve the React application for browser routes and send `/api` requests to FastAPI. On a fresh load of `/` or a dashboard, wait for the session check before showing private content.

To restore a session after a refresh, `SessionProvider` calls [`GET /api/sessions/current`](../api-specification.md#accounts-and-schedules). FastAPI checks the session cookie and returns the role and, for doctors, `doctor_id`. A missing or expired session returns `401`.
