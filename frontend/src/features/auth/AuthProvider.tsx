import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tokenStorage } from '@/lib/tokenStorage'
import { authApi } from './api'
import { AuthContext, type AuthContextValue } from './AuthContext'
import type { LoginPayload } from './types'

const meQueryKey = ['auth', 'me'] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())

  // The token is the source of truth; /auth/me restores the user profile after a reload.
  const meQuery = useQuery({
    queryKey: meQueryKey,
    queryFn: authApi.me,
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  })

  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  // A 401 from any request logs the user out.
  useEffect(() => tokenStorage.onUnauthorized(logout), [logout])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await authApi.login(payload)
      tokenStorage.set(res.token)
      queryClient.setQueryData(meQueryKey, res.user)
      setToken(res.token)
    },
    [queryClient],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data ?? null,
      isAuthenticated: !!token,
      isRestoring: !!token && meQuery.isPending,
      login,
      logout,
    }),
    [token, meQuery.data, meQuery.isPending, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
