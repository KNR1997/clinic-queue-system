import { CheckCircleOutlined, StopOutlined, TeamOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Card, Col, Flex, Row, Statistic, Typography } from 'antd'
import { useAuth } from '@/features/auth/AuthContext'
import { http } from '@/lib/http'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  disabledUsers: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, isPending } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => http.get<DashboardStats>('/dashboard/stats').then((r) => r.data),
  })

  const cards = [
    { title: 'Total users', value: data?.totalUsers, icon: <TeamOutlined /> },
    { title: 'Active', value: data?.activeUsers, icon: <CheckCircleOutlined /> },
    { title: 'Disabled', value: data?.disabledUsers, icon: <StopOutlined /> },
  ]

  return (
    <Flex vertical gap={16}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Welcome back{user ? `, ${user.name}` : ''}
      </Typography.Title>
      <Row gutter={[16, 16]}>
        {cards.map((c) => (
          <Col key={c.title} xs={24} sm={12} lg={8}>
            <Card loading={isPending}>
              <Statistic title={c.title} value={c.value} prefix={c.icon} />
            </Card>
          </Col>
        ))}
      </Row>
    </Flex>
  )
}
