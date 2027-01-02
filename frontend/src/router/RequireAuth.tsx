import { Button, Result } from 'antd'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/AuthContext'
import { PageLoader } from '@/pages/PageLoader'

/** Sends signed-out users to /sign-in. They come back to this page afterwards. */
export function RequireAuth() {
  const { user, isRestoring, restoreFailed, retryRestore } = useAuth()
  const location = useLocation()

  if (isRestoring) return <PageLoader />
  if (restoreFailed) {
    return (
      <Result
        status="warning"
        title="Cannot reach the clinic server"
        subTitle="Check your connection, then try again."
        extra={
          <Button type="primary" onClick={retryRestore}>
            Try again
          </Button>
        }
      />
    )
  }
  if (!user) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
