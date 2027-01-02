import { lazy } from 'react'

// Pages are lazy-loaded so each one becomes its own chunk.
// Kept in their own module so the route table file stays fast-refresh friendly.
export const SignInPage = lazy(() => import('@/features/auth/SignInPage'))
export const HomePage = lazy(() => import('@/features/home/HomePage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
