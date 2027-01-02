import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Flex, Form, Input, Typography, theme } from 'antd'
import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { APP_TITLE } from '@/appTitle'
import { getErrorMessage } from '@/lib/http'
import { PageLoader } from '@/pages/PageLoader'
import { homePaths } from '@/router/homePaths'
import { useAuth } from './AuthContext'
import type { Credentials } from './types'

export default function SignInPage() {
  const { user, isRestoring, signIn } = useAuth()
  const location = useLocation()
  const { token } = theme.useToken()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (isRestoring) return <PageLoader />
  if (user) {
    // Return to the page that asked for the sign-in, unless it belongs to another role. On a
    // shared computer, the last person to sign out may have had a different one.
    const home = homePaths[user.role]
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from?.startsWith(home) ? from : home} replace />
  }

  const onFinish = async (credentials: Credentials) => {
    setError(null)
    setSubmitting(true)
    try {
      await signIn(credentials)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Flex
      align="center"
      justify="center"
      style={{ minHeight: '100vh', padding: 16, background: token.colorBgLayout }}
    >
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={1} style={{ marginTop: 0, fontSize: token.fontSizeHeading3 }}>
          {APP_TITLE}
        </Typography.Title>
        <Typography.Paragraph type="secondary">Sign in to continue</Typography.Paragraph>

        {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} />}

        <Form<Credentials> layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
          >
            <Input prefix={<MailOutlined />} autoComplete="username" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={submitting}>
            Sign in
          </Button>
        </Form>
      </Card>
    </Flex>
  )
}
