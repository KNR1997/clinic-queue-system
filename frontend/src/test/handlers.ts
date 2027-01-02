import { http, HttpResponse } from 'msw'
import type { NewStaffMember, StaffChanges, StaffMember } from '@/features/admin/types'
import type {
  Credentials,
  NewPassword,
  PatientRegistration,
  SessionUser,
} from '@/features/auth/types'

/** Fake backend for tests. Keep its replies the same as the real API. */
export const ADMIN: SessionUser = { name: 'Asha Admin', role: 'Admin', doctor_id: null }
export const CREDENTIALS: Credentials = { email: 'asha@example.com', password: 'correct horse' }

/** Works once, like the one in a reset email. */
export const RESET_TOKEN = 'token-from-the-email'

// Stands in for the session cookie.
let signedIn: SessionUser | null = null

const STAFF: StaffMember[] = [
  {
    user_id: 1,
    name: 'Asha Admin',
    email: 'asha@example.com',
    role: 'Admin',
    active: true,
    doctor_id: null,
    room: null,
  },
  {
    user_id: 2,
    name: 'Dr Silva',
    email: 'silva@example.com',
    role: 'Doctor',
    active: true,
    doctor_id: 1,
    room: '3',
  },
]
let staff = STAFF
let password = CREDENTIALS.password
let resetTokenUsed = false

export function resetFakeBackend() {
  signedIn = null
  staff = STAFF
  password = CREDENTIALS.password
  resetTokenUsed = false
}

export function signInAs(user: SessionUser | null) {
  signedIn = user
}

const notSignedIn = () => HttpResponse.json({ detail: 'Sign in to continue' }, { status: 401 })

const emailTaken = (email: string | undefined, userId?: number) =>
  staff.some((member) => member.email === email && member.user_id !== userId)
const conflict = (detail: string) => HttpResponse.json({ detail }, { status: 409 })

export const handlers = [
  http.post('/api/patients', async ({ request }) => {
    const { email } = (await request.json()) as PatientRegistration
    if (emailTaken(email)) return conflict('This email is already registered')
    return HttpResponse.json({ patient_id: 1 }, { status: 201 })
  }),

  http.post('/api/password-resets', () =>
    HttpResponse.json({
      message: 'If this email has an account, we have sent a link to reset it.',
    }),
  ),

  http.post('/api/password-resets/confirm', async ({ request }) => {
    const sent = (await request.json()) as NewPassword
    if (sent.reset_token !== RESET_TOKEN || resetTokenUsed) {
      return HttpResponse.json(
        { detail: 'This reset link is invalid or has expired' },
        { status: 400 },
      )
    }
    resetTokenUsed = true
    password = sent.new_password
    signedIn = null
    return HttpResponse.json({
      message: 'Your password has been changed. You can now sign in.',
    })
  }),

  http.post('/api/sessions', async ({ request }) => {
    const sent = (await request.json()) as Credentials
    if (sent.email !== CREDENTIALS.email || sent.password !== password) {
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

  http.get('/api/staff', () => HttpResponse.json(staff)),

  http.post('/api/staff', async ({ request }) => {
    const { name, email, role, room } = (await request.json()) as NewStaffMember
    if (emailTaken(email)) return conflict('This email is already registered')
    const member: StaffMember = {
      user_id: staff.length + 1,
      name,
      email,
      role,
      active: true,
      doctor_id: role === 'Doctor' ? 2 : null,
      room: room ?? null,
    }
    staff = [...staff, member]
    return HttpResponse.json(member, { status: 201 })
  }),

  http.patch('/api/staff/:userId', async ({ request, params }) => {
    const userId = Number(params.userId)
    const changes = (await request.json()) as StaffChanges
    if (emailTaken(changes.email, userId)) return conflict('This email is already registered')
    if (userId === 1 && changes.active === false) {
      return conflict('You cannot remove your own admin access')
    }
    staff = staff.map((member) => (member.user_id === userId ? { ...member, ...changes } : member))
    if (userId === 1 && signedIn && changes.name) signedIn = { ...signedIn, name: changes.name }
    return HttpResponse.json(staff.find((member) => member.user_id === userId))
  }),
]
