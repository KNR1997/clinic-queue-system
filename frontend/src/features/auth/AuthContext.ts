import { createContext, useContext } from 'react'
import type { Credentials, SessionUser } from './types'

export interface AuthContextValue {
  /** null when nobody is signed in. */
  user: SessionUser | null
  /** True while asking the server who is signed in, after opening or refreshing the page. */
  isRestoring: boolean
  /** True when the server could not answer that question. */
  restoreFailed: boolean
  retryRestore: () => void
  signIn: (credentials: Credentials) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
