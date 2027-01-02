import { hasStatus, http } from '@/lib/http'
import type { Credentials, SessionUser } from './types'

export const currentUserKey = ['currentUser'] as const

export const authApi = {
  signIn: (credentials: Credentials) =>
    http.post<SessionUser>('/sessions', credentials).then((r) => r.data),

  /** Returns null when nobody is signed in. */
  currentUser: async (): Promise<SessionUser | null> => {
    try {
      return (await http.get<SessionUser>('/sessions/current')).data
    } catch (error) {
      if (hasStatus(error, 401)) return null
      throw error
    }
  },

  signOut: async () => {
    try {
      await http.delete('/sessions/current')
    } catch (error) {
      // The session had already ended, which is what the user wanted.
      if (!hasStatus(error, 401)) throw error
    }
  },
}
