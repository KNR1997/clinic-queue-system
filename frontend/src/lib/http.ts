import axios, { type AxiosError } from 'axios'

// The browser adds the session cookie to these requests by itself.
export const http = axios.create({ baseURL: '/api', timeout: 15_000 })

let handleSessionEnded = () => {}

/** Sets what happens when the server says the user is no longer signed in. */
export function onSessionEnded(handler: () => void) {
  handleSessionEnded = handler
  return () => {
    handleSessionEnded = () => {}
  }
}

http.interceptors.response.use(undefined, (error: AxiosError) => {
  // A 401 from /sessions is a wrong password or "not signed in yet", not an expired session.
  const isSessionRequest = error.config?.url?.startsWith('/sessions')
  if (error.response?.status === 401 && !isSessionRequest) handleSessionEnded()
  return Promise.reject(error)
})

export function hasStatus(error: unknown, status: number) {
  return axios.isAxiosError(error) && error.response?.status === status
}

/** Gets the problem with each field when the server rejects the input. */
export function getFieldErrors(error: unknown) {
  if (!axios.isAxiosError<{ errors?: { field: string; message: string }[] }>(error)) return []
  return (error.response?.data?.errors ?? []).map(({ field, message }) => ({
    name: field,
    errors: [message],
  }))
}

/** Gets a message to show the user from a failed request. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.') {
  if (axios.isAxiosError<{ detail?: string }>(error)) {
    if (!error.response) return 'Cannot reach the clinic server. Check your connection.'
    return error.response.data?.detail ?? fallback
  }
  return fallback
}
