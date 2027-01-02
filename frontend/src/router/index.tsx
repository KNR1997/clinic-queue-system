import { createBrowserRouter, type RouteObject } from 'react-router'
import { PatientLayout } from '@/layouts/PatientLayout'
import { StaffLayout } from '@/layouts/StaffLayout'
import { RouteError } from '@/pages/RouteError'
import { HomeRedirect } from './HomeRedirect'
import {
  AdminDashboard,
  DoctorDashboard,
  NotFoundPage,
  PatientDashboard,
  ReceptionistDashboard,
  SignInPage,
} from './lazyPages'
import { adminNav, doctorNav, receptionNav } from './navigation'
import { RequireAuth } from './RequireAuth'
import { RequireRole } from './RequireRole'

export const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    children: [
      { path: '/sign-in', element: <SignInPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/', element: <HomeRedirect /> },
          {
            element: <RequireRole role="Patient" />,
            children: [
              {
                element: <PatientLayout />,
                children: [{ path: '/patient', element: <PatientDashboard /> }],
              },
            ],
          },
          {
            element: <RequireRole role="Receptionist" />,
            children: [
              {
                element: <StaffLayout navItems={receptionNav} />,
                children: [{ path: '/reception', element: <ReceptionistDashboard /> }],
              },
            ],
          },
          {
            element: <RequireRole role="Doctor" />,
            children: [
              {
                element: <StaffLayout navItems={doctorNav} />,
                children: [{ path: '/doctor', element: <DoctorDashboard /> }],
              },
            ],
          },
          {
            element: <RequireRole role="Admin" />,
            children: [
              {
                element: <StaffLayout navItems={adminNav} />,
                children: [{ path: '/admin', element: <AdminDashboard /> }],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
