import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { Alert, Button, Flex, Form, Input } from 'antd'
import { Link, Navigate, useLocation } from 'react-router'
import { APP_TITLE } from '@/appTitle'
import { useFormSubmit } from '@/lib/useFormSubmit'
import { PageLoader } from '@/pages/PageLoader'
import { homePaths } from '@/router/homePaths'
import { AuthCard } from './AuthCard'
import { useAuth } from './AuthContext'
import { emailRules } from './rules'
import type { Credentials, SignInState } from './types'

export default function SignInPage() {
  const { user, isRestoring, signIn } = useAuth()
  const state = useLocation().state as SignInState | null
  const [form] = Form.useForm<Credentials>()
  const { onFinish, error, submitting } = useFormSubmit(form, signIn)

  if (isRestoring) return <PageLoader />
  if (user) {
    // Return to the page that asked for the sign-in, unless it belongs to another role. On a
    // shared computer, the last person to sign out may have had a different one.
    const home = homePaths[user.role]
    const from = state?.from
    return <Navigate to={from?.startsWith(home) ? from : home} replace />
  }

  return (
    <AuthCard title={APP_TITLE} description="Sign in to continue">
      {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} />}
      {!error && state?.notice && (
        <Alert type="success" showIcon style={{ marginBottom: 16 }} title={state.notice} />
      )}

      <Form<Credentials>
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        initialValues={{ email: state?.email }}
      >
        <Form.Item label="Email" name="email" rules={emailRules}>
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

      <Flex justify="space-between" wrap gap={8} style={{ marginTop: 16 }}>
        <Link to="/register">Create a patient account</Link>
        <Link to="/reset-password">Forgot your password?</Link>
      </Flex>
    </AuthCard>
  )
}
