import { createContext, useContext } from 'react'
import type { AuthUser, LoginPayload } from './types'

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  /** True while restoring the session from a stored token on first load. */
  isRestoring: boolean
  login: (payload: LoginPayload) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
