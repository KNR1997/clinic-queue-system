import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http as mock } from 'msw'
import { ADMIN, CREDENTIALS, signInAs } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

async function fillForm(email: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText(/^Name/), 'Nimali Perera')
  await user.type(screen.getByLabelText(/^Email/), email)
  await user.type(screen.getByLabelText(/^Password/), 'correct horse')
  return user
}

const submit = { name: 'Create account' }

it('creates an account, then asks the patient to sign in', async () => {
  const sent: unknown[] = []
  server.use(
    mock.post('/api/patients', async ({ request }) => {
      sent.push(await request.clone().json())
    }),
  )
  const { router } = renderApp('/sign-in')
  await userEvent.click(await screen.findByRole('link', { name: 'Create a patient account' }))
  const user = await fillForm('nimali@example.com')
  await user.type(screen.getByLabelText(/^Phone/), ' ')
  await user.click(screen.getByRole('button', submit))

  expect(await screen.findByText('Your account is ready. Sign in.')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/sign-in')
  expect(screen.getByLabelText('Email')).toHaveValue('nimali@example.com')
  // The blank phone number is left out, because the API rejects it.
  expect(sent).toEqual([
    { name: 'Nimali Perera', email: 'nimali@example.com', password: 'correct horse' },
  ])
})

it('keeps what was typed when the email is taken', async () => {
  renderApp('/register')
  const user = await fillForm(CREDENTIALS.email)
  await user.click(screen.getByRole('button', submit))

  expect(await screen.findByText('This email is already registered')).toBeInTheDocument()
  expect(screen.getByLabelText(/^Name/)).toHaveValue('Nimali Perera')
})

it('checks the password length before sending', async () => {
  renderApp('/register')
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText(/^Password/), 'short')
  await user.click(screen.getByRole('button', submit))

  expect(await screen.findByText('Use 8 to 128 characters')).toBeInTheDocument()
})

it('sends signed-in users to their own page', async () => {
  signInAs(ADMIN)
  const { router } = renderApp('/register')

  expect(await screen.findByRole('heading', { name: 'Staff' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/staff')
})
