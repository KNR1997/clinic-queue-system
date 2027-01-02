import { App } from 'antd'
import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/features/auth/AuthContext'
import type { Role } from '@/features/auth/types'
import { homePaths } from './homePaths'

/**
 * Sends anyone with another role back to their own page. Use inside RequireAuth.
 *
 * This only keeps people out of pages that are no use to them. The server protects the
 * data by checking the role on every request.
 */
export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth()
  const { message } = App.useApp()
  const isAllowed = user?.role === role

  useEffect(() => {
    if (!isAllowed) {
      // The key stops the same message appearing twice.
      message.warning({ key: 'wrong-role', content: 'You do not have access to that page.' })
    }
  }, [isAllowed, message])

  if (!user) return null
  if (!isAllowed) return <Navigate to={homePaths[user.role]} replace />
  return <Outlet />
}
