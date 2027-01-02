import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Role } from '@/features/auth/types'
import { CREDENTIALS, signInAs } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'

const areas: { role: Role; path: string; title: string; start?: string }[] = [
  { role: 'Patient', path: '/patient', title: 'My visits' },
  { role: 'Receptionist', path: '/reception', title: 'Reception' },
  { role: 'Doctor', path: '/doctor', title: 'My queue' },
  { role: 'Admin', path: '/admin', start: '/admin/staff', title: 'Staff' },
]

const signInWithRole = (role: Role) => signInAs({ name: `Test ${role}`, role, doctor_id: null })

describe.each(areas)('a signed-in $role', ({ role, path, title, start = path }) => {
  beforeEach(() => signInWithRole(role))

  it('starts on their own page', async () => {
    const { router } = renderApp('/')

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(start)
  })

  it.each(areas.filter((area) => area.role !== role).map((area) => area.path))(
    'is sent back from %s with a message',
    async (otherPath) => {
      const { router } = renderApp(otherPath)

      expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
      expect(router.state.location.pathname).toBe(start)
      expect(await screen.findByText('You do not have access to that page.')).toBeInTheDocument()
    },
  )
})

it.each(areas.map((area) => area.path))('%s needs a sign-in', async (path) => {
  const { router } = renderApp(path)

  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/sign-in')
})

it('ignores the last page when the next person has another role', async () => {
  const { router } = renderApp('/doctor')
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email'), CREDENTIALS.email)
  await user.type(screen.getByLabelText('Password'), CREDENTIALS.password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))

  expect(await screen.findByRole('heading', { name: 'Staff' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/staff')
  expect(screen.queryByText('You do not have access to that page.')).not.toBeInTheDocument()
})

it('shows a not found page for an unknown path', async () => {
  renderApp('/no-such-page')

  expect(await screen.findByText('This page does not exist.')).toBeInTheDocument()
})
