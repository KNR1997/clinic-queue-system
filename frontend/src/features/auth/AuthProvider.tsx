import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { onSessionEnded } from '@/lib/http'
import { authApi, currentUserKey } from './api'
import { AuthContext, type AuthContextValue } from './AuthContext'
import type { Credentials } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  // JavaScript cannot read the session cookie, so ask the server who is signed in.
  // A failed check after that keeps the known user, so only the first one counts as an error.
  const { data, isPending, isLoadingError, refetch } = useQuery({
    queryKey: currentUserKey,
    queryFn: authApi.currentUser,
    retry: false,
    staleTime: Infinity,
  })

  const forgetUser = useCallback(() => {
    queryClient.setQueryData(currentUserKey, null)
    // Do not leave one person's data in memory for the next person.
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== currentUserKey[0] })
  }, [queryClient])

  useEffect(() => onSessionEnded(forgetUser), [forgetUser])

  const signIn = useCallback(
    async (credentials: Credentials) => {
      queryClient.setQueryData(currentUserKey, await authApi.signIn(credentials))
    },
    [queryClient],
  )

  const signOut = useCallback(async () => {
    await authApi.signOut()
    forgetUser()
  }, [forgetUser])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data ?? null,
      isRestoring: isPending,
      restoreFailed: isLoadingError,
      retryRestore: () => void refetch(),
      signIn,
      signOut,
    }),
    [data, isPending, isLoadingError, refetch, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
