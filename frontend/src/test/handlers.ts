import { http, HttpResponse } from 'msw'
import type { Credentials, SessionUser } from '@/features/auth/types'

/** Fake backend for tests. Keep its replies the same as the real API. */
export const ADMIN: SessionUser = { name: 'Asha Admin', role: 'Admin', doctor_id: null }
export const CREDENTIALS: Credentials = { email: 'asha@example.com', password: 'correct horse' }

// Stands in for the session cookie.
let signedIn: SessionUser | null = null

export function signInAs(user: SessionUser | null) {
  signedIn = user
}

const notSignedIn = () => HttpResponse.json({ detail: 'Sign in to continue' }, { status: 401 })

export const handlers = [
  http.post('/api/sessions', async ({ request }) => {
    const sent = (await request.json()) as Credentials
    if (sent.email !== CREDENTIALS.email || sent.password !== CREDENTIALS.password) {
      return HttpResponse.json({ detail: 'Incorrect email or password' }, { status: 401 })
    }
    signedIn = ADMIN
    return HttpResponse.json(signedIn)
  }),

  http.get('/api/sessions/current', () => (signedIn ? HttpResponse.json(signedIn) : notSignedIn())),

  http.delete('/api/sessions/current', () => {
    if (!signedIn) return notSignedIn()
    signedIn = null
    return new HttpResponse(null, { status: 204 })
  }),
]
