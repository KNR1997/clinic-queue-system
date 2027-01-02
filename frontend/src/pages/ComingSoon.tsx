import { Card, Empty, Typography } from 'antd'
import { useAuth } from '@/features/auth/AuthContext'

interface Props {
  title: string
  description: string
}

/** Stands in for a role's page until its first feature is built. */
export function ComingSoon({ title, description }: Props) {
  const { user } = useAuth()

  return (
    <>
      <Typography.Title level={1} style={{ marginTop: 0, fontSize: 24 }}>
        {title}
      </Typography.Title>
      <Typography.Paragraph>Welcome, {user?.name}.</Typography.Paragraph>
      <Card>
        <Empty description={description} />
      </Card>
    </>
  )
}
