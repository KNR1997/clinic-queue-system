import { lazy } from 'react'

// Pages are lazy-loaded so each one becomes its own chunk.
// Kept in their own module so the route table file stays fast-refresh friendly.
export const LoginPage = lazy(() => import('@/features/auth/LoginPage'))
export const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
export const UsersPage = lazy(() => import('@/features/users/UsersPage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
