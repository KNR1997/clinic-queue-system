import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ADMIN, CREDENTIALS, RESET_TOKEN, signInAs } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'

const link = `/reset-password#token=${RESET_TOKEN}`
const NEW_PASSWORD = 'battery staple'

async function chooseNewPassword() {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('New password'), NEW_PASSWORD)
  await user.click(screen.getByRole('button', { name: 'Change password' }))
  return user
}

it('asks for an email and confirms without saying whether it has an account', async () => {
  renderApp('/sign-in')
  const user = userEvent.setup()
  await user.click(await screen.findByRole('link', { name: 'Forgot your password?' }))
  // Wait for the new page, because the sign-in page has an Email field too.
  await screen.findByRole('heading', { name: 'Reset your password' })
  await user.type(await screen.findByLabelText('Email'), 'nobody@example.com')
  await user.click(screen.getByRole('button', { name: 'Email me a link' }))

  expect(await screen.findByText(/If this email has an account/)).toBeInTheDocument()
})

it('changes the password from the emailed link', async () => {
  renderApp(link)
  const user = await chooseNewPassword()
  expect(await screen.findByText(/Your password has been changed/)).toBeInTheDocument()

  await user.type(screen.getByLabelText('Email'), CREDENTIALS.email)
  await user.type(screen.getByLabelText('Password'), NEW_PASSWORD)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))

  expect(await screen.findByRole('heading', { name: 'Staff' })).toBeInTheDocument()
})

it('returns to sign-in even when someone was signed in', async () => {
  signInAs(ADMIN)
  const { router } = renderApp(link)
  await screen.findByLabelText('New password')
  await chooseNewPassword()

  expect(await screen.findByText(/Your password has been changed/)).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/sign-in')
})

it('offers a new link when the old one does not work', async () => {
  renderApp('/reset-password#token=used-already')
  const user = await chooseNewPassword()
  expect(await screen.findByText('This reset link is invalid or has expired')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Ask for a new link' }))

  expect(await screen.findByRole('button', { name: 'Email me a link' })).toBeInTheDocument()
})
