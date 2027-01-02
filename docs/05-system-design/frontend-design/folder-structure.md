# Clinic Queue System — Frontend Folder Structure

This layout places the [React and TypeScript application](architecture.md) in `frontend/` beside the [FastAPI backend](../backend-design/folder-structure.md). Each feature keeps its page, controls and hooks together. The tree expands `auth/` as an example.

```text
frontend/
├── src/
│   ├── main.tsx                  # Mount the React application
│   ├── App.tsx                   # Wrap the routes in the theme, data and sign-in providers
│   ├── router/                   # Paths, sidebar menus, RequireAuth and RequireRole
│   ├── layouts/                  # PatientLayout for phones, StaffLayout with a sidebar
│   ├── pages/                    # Not found, error, loading and coming soon screens
│   ├── theme/                    # Colors and light or dark mode
│   ├── lib/
│   │   ├── http.ts               # Shared axios client, errors and expired sessions
│   │   ├── queryClient.ts        # TanStack Query settings
│   │   └── useFormSubmit.ts      # Send a form and show its errors
│   ├── features/
│   │   ├── auth/                 # Sign-in, registration and reset
│   │   │   ├── SignInPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ResetPasswordPage.tsx
│   │   │   ├── AuthProvider.tsx  # Share who is signed in
│   │   │   ├── api.ts            # Requests to the API
│   │   │   ├── types.ts          # Request and response types
│   │   │   └── auth.test.tsx
│   │   ├── patient/              # PatientDashboard, BookingForm and TicketCard
│   │   ├── reception/            # ReceptionistDashboard, WalkInForm and ReceptionActions
│   │   ├── doctor/               # DoctorDashboard and ConsultationControls
│   │   ├── admin/                # StaffPage and StaffForm, with ScheduleEditor to come
│   │   └── waiting-room/         # WaitingRoomPage and CalledTicketBoard
│   ├── shared/                   # DoctorSelector, QueueTable, ConnectionStatus and useLiveView
│   └── test/                     # Test setup and fake API replies
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts                # Forwards /api to the backend during development
```

The `waiting-room/` and `shared/` folders are planned. The `patient/`, `reception/` and `doctor/` folders hold only a placeholder dashboard so far. Some names in the other frontend documents differ from the code.

| Name in the designs | In the code |
| --- | --- |
| `SessionProvider` | `AuthProvider` |
| `AppRoutes` | `router/index.tsx` |
| `RoleGate` | `RequireAuth` checks the sign-in, then `RequireRole` checks the role |
| `AdminDashboard` | `StaffPage`, with a separate page planned for schedules |
| `AuthPage` | `SignInPage`, `RegisterPage` and `ResetPasswordPage` |

## Conventions

- Use `PascalCase` for [components](component-hierarchy.md) and start hook names with `use`. Use `.tsx` for files with JSX and `.ts` for other TypeScript files. Place each component or hook test beside its source file.
- Keep [routing](routing-and-navigation.md) in `router/` and session setup in `features/auth/`. Move reusable code to `shared/` when multiple features need it. Receptionists and doctors share `QueueTable` and keep their actions in their own folders.
- Keep [request and response types](api-integration.md) in the same feature folder as their API functions. Hooks manage [loading, errors and live updates](state-management.md). FastAPI checks permissions and applies the queue rules.

## Example — Book a slot

`BookingForm` submits the selected slot through `useBooking`. The hook calls `bookAppointment` in the feature’s `api.ts`, which sends [`POST /api/appointments`](../backend-design/sequence-diagrams.md#2-book-an-appointment) through `lib/http.ts`. In `BookingForm.test.tsx`, simulate a `409` response and check that the form keeps the doctor and date while refreshing available times.
