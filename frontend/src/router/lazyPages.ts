import { lazy } from 'react'

// Pages are lazy-loaded so each one becomes its own chunk.
// Kept in their own module so the route table file stays fast-refresh friendly.
export const SignInPage = lazy(() => import('@/features/auth/SignInPage'))
export const RegisterPage = lazy(() => import('@/features/auth/RegisterPage'))
export const ResetPasswordPage = lazy(() => import('@/features/auth/ResetPasswordPage'))
export const PatientDashboard = lazy(() => import('@/features/patient/PatientDashboard'))
export const ReceptionistDashboard = lazy(
  () => import('@/features/reception/ReceptionistDashboard'),
)
export const DoctorDashboard = lazy(() => import('@/features/doctor/DoctorDashboard'))
export const StaffPage = lazy(() => import('@/features/admin/StaffPage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
