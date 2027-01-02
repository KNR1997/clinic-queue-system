import { Alert, Button, Form, Input } from 'antd'
import { Link, Navigate, useNavigate } from 'react-router'
import { useFormSubmit } from '@/lib/useFormSubmit'
import { PageLoader } from '@/pages/PageLoader'
import { authApi } from './api'
import { AuthCard } from './AuthCard'
import { useAuth } from './AuthContext'
import { emailRules, nameRules, newPasswordRules } from './rules'
import type { PatientRegistration, SignInState } from './types'

/** Patients create their own account here. Admins add staff on the Staff page. */
export default function RegisterPage() {
  const { user, isRestoring } = useAuth()
  const navigate = useNavigate()
  const [form] = Form.useForm<PatientRegistration>()
  const { onFinish, error, submitting } = useFormSubmit(form, async (values) => {
    // The API rejects an empty phone number, so leave it out.
    await authApi.register({ ...values, phone: values.phone?.trim() || undefined })
    const state: SignInState = { notice: 'Your account is ready. Sign in.', email: values.email }
    navigate('/sign-in', { replace: true, state })
  })

  if (isRestoring) return <PageLoader />
  if (user) return <Navigate to="/" replace />

  return (
    <AuthCard title="Create a patient account" description="Use it to book and follow your visits.">
      {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} />}

      <Form<PatientRegistration>
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark="optional"
      >
        <Form.Item label="Name" name="name" rules={nameRules}>
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={emailRules}>
          <Input autoComplete="username" inputMode="email" />
        </Form.Item>
        <Form.Item
          label="Phone"
          name="phone"
          rules={[{ max: 30, message: 'Use up to 30 characters' }]}
        >
          <Input autoComplete="tel" inputMode="tel" />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          extra="Use at least 8 characters."
          rules={newPasswordRules}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          Create account
        </Button>
      </Form>

      <div style={{ marginTop: 16 }}>
        <Link to="/sign-in">Already have an account? Sign in</Link>
      </div>
    </AuthCard>
  )
}
