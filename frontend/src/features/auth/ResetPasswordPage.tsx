import { Alert, Button, Form, Input } from 'antd'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useFormSubmit } from '@/lib/useFormSubmit'
import { authApi } from './api'
import { AuthCard } from './AuthCard'
import { useAuth } from './AuthContext'
import { emailRules, newPasswordRules } from './rules'
import type { SignInState } from './types'

/** Asks for an email address, or for a new password when opened from the emailed link. */
export default function ResetPasswordPage() {
  // The link is /reset-password#token=... Browsers keep the part after "#" to themselves, so
  // the token never reaches a server log.
  const token = new URLSearchParams(useLocation().hash.slice(1)).get('token')

  // The key starts a fresh form when another link is opened in the same tab.
  return token ? <NewPasswordForm key={token} token={token} /> : <RequestLinkForm />
}

function RequestLinkForm() {
  const [form] = Form.useForm<{ email: string }>()
  const [confirmation, setConfirmation] = useState<string | null>(null)
  const { onFinish, error, submitting } = useFormSubmit(form, async ({ email }) => {
    setConfirmation(await authApi.requestPasswordReset(email))
  })

  return (
    <AuthCard
      title="Reset your password"
      description={confirmation ? undefined : 'We will email you a link to choose a new one.'}
    >
      {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} />}

      {confirmation ? (
        <Alert
          type="success"
          showIcon
          title={confirmation}
          description="The link works once and expires in 30 minutes. Check your spam folder too."
        />
      ) : (
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item label="Email" name="email" rules={emailRules}>
            <Input autoComplete="username" inputMode="email" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={submitting}>
            Email me a link
          </Button>
        </Form>
      )}

      <div style={{ marginTop: 16 }}>
        <Link to="/sign-in">Back to sign in</Link>
      </div>
    </AuthCard>
  )
}

function NewPasswordForm({ token }: { token: string }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm<{ new_password: string }>()
  const { onFinish, error, submitting } = useFormSubmit(form, async ({ new_password }) => {
    const notice = await authApi.resetPassword({ reset_token: token, new_password })
    // The reset ended this person's sessions. Also end anyone else's in this browser, so the
    // sign-in page opens. The password has changed even if this fails.
    if (user) await signOut().catch(() => {})
    const state: SignInState = { notice }
    navigate('/sign-in', { replace: true, state })
  })

  return (
    <AuthCard
      title="Choose a new password"
      description="You will be signed out on all your devices."
    >
      {error && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={error}
          description={<Link to="/reset-password">Ask for a new link</Link>}
        />
      )}

      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          label="New password"
          name="new_password"
          extra="Use at least 8 characters."
          rules={newPasswordRules}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          Change password
        </Button>
      </Form>
    </AuthCard>
  )
}
