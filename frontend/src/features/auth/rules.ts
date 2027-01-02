import type { FormItemProps } from 'antd'

type Rules = FormItemProps['rules']

// Shared by every form that creates or changes an account. The limits match the API, which
// checks them again.
export const nameRules: Rules = [
  { required: true, whitespace: true, message: 'Enter a name' },
  { max: 100, message: 'Use up to 100 characters' },
]
export const emailRules: Rules = [{ required: true, type: 'email', message: 'Enter a valid email' }]
export const newPasswordRules: Rules = [
  { required: true, min: 8, max: 128, message: 'Use 8 to 128 characters' },
]
