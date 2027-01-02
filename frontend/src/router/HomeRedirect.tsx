import { Navigate } from 'react-router'
import { useAuth } from '@/features/auth/AuthContext'
import { homePaths } from './homePaths'

/** Opens the signed-in user's own page. Use inside RequireAuth. */
export function HomeRedirect() {
  const { user } = useAuth()
  return user && <Navigate to={homePaths[user.role]} replace />
}
