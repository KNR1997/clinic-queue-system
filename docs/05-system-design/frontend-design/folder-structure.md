# Clinic Queue System — Frontend Folder Structure

This proposed layout places the [React and TypeScript application](architecture.md) in `frontend/` beside the [FastAPI backend](../backend-design/folder-structure.md). Each feature keeps its page, controls and hooks together. The tree expands `patient/` as an example.

```text
frontend/
├── src/
│   ├── main.tsx                  # Mount the React application
│   ├── app/
│   │   ├── App.tsx               # Wrap AppRoutes in SessionProvider
│   │   ├── AppRoutes.tsx         # Map browser paths to pages
│   │   ├── RoleGate.tsx          # Check the role before showing a dashboard
│   │   └── SessionProvider.tsx   # Share sign-in status, role and doctor ID
│   ├── features/
│   │   ├── auth/                 # AuthPage, sign-in, registration and reset
│   │   ├── patient/
│   │   │   ├── PatientDashboard.tsx
│   │   │   ├── BookingForm.tsx
│   │   │   ├── BookingForm.test.tsx
│   │   │   ├── TicketCard.tsx
│   │   │   └── useBooking.ts
│   │   ├── reception/            # ReceptionistDashboard, WalkInForm and ReceptionActions
│   │   ├── doctor/               # DoctorDashboard and ConsultationControls
│   │   ├── admin/                # AdminDashboard, StaffManager and ScheduleEditor
│   │   └── waiting-room/         # WaitingRoomPage and CalledTicketBoard
│   ├── shared/
│   │   ├── DoctorSelector.tsx
│   │   ├── QueueTable.tsx
│   │   ├── ConnectionStatus.tsx
│   │   └── useLiveView.ts        # Load a view, subscribe and reconnect
│   ├── api/
│   │   ├── client.ts             # Shared fetch and EventSource client for /api
│   │   ├── accounts.ts           # Sessions, patient accounts and staff
│   │   ├── schedules.ts          # Doctors, working hours and free slots
│   │   ├── bookings.ts           # Book and cancel visits
│   │   ├── queues.ts             # Check-in, walk-ins and consultation actions
│   │   └── liveViews.ts          # Ticket, queue and public display types and paths
│   └── styles.css                # Common styles for all screens
├── tests/                        # Flows across pages, such as sign-in to booking
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Conventions

- Use `PascalCase` for [components](component-hierarchy.md) and start hook names with `use`. Use `.tsx` for files with JSX and `.ts` for other TypeScript files. Place each component or hook test beside its source file.
- Keep [routing](routing-and-navigation.md) and session setup in `app/`. Move reusable code to `shared/` when multiple features need it. Receptionists and doctors share `QueueTable` and keep their actions in their own folders.
- Keep [request and response types](api-integration.md) beside their API functions. Hooks manage [loading, errors and live updates](state-management.md). FastAPI checks permissions and applies the queue rules.

## Example — Book a slot

`BookingForm` submits the selected slot through `useBooking`. The hook calls `bookAppointment` in `api/bookings.ts`, which sends [`POST /api/appointments`](../backend-design/sequence-diagrams.md#2-book-an-appointment) through `api/client.ts`. In `BookingForm.test.tsx`, simulate a `409` response and check that the form keeps the doctor and date while refreshing available times.
