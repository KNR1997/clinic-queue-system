import { Typography } from 'antd'
import { useAuth } from '@/features/auth/AuthContext'

/** A placeholder until each role has its own page. */
export default function HomePage() {
  const { user } = useAuth()

  return (
    <>
      <Typography.Title level={1} style={{ marginTop: 0 }}>
        Welcome, {user?.name}
      </Typography.Title>
      <Typography.Paragraph>You are signed in as {user?.role}.</Typography.Paragraph>
    </>
  )
}
