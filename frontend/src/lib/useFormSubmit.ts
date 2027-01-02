import type { FormInstance } from 'antd'
import { useState } from 'react'
import { getErrorMessage, getFieldErrors } from './http'

/**
 * Sends a form and shows what went wrong. Problems with a field appear beside it. Anything
 * else is returned as `error`, to show above the form.
 */
export function useFormSubmit<Values>(
  form: FormInstance<Values>,
  submit: (values: Values) => Promise<void>,
) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onFinish = async (values: Values) => {
    setError(null)
    setSubmitting(true)
    try {
      await submit(values)
    } catch (e) {
      const fieldErrors = getFieldErrors(e)
      const isOnForm = ({ name }: { name: string }) => name in (values as object)
      if (fieldErrors.length > 0 && fieldErrors.every(isOnForm)) {
        form.setFields(fieldErrors as Parameters<typeof form.setFields>[0])
      } else {
        setError(getErrorMessage(e))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return { onFinish, error, submitting }
}
