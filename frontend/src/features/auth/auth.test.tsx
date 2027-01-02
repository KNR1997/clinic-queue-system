import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '@/lib/tokenStorage'
import { MOCK_ADMIN } from '@/mocks/db'
import { renderApp } from '@/test/renderApp'

describe('auth', () => {
  it('redirects unauthenticated users to the login page', async () => {
    const { router } = renderApp('/users')
    expect(await screen.findByRole('button', { name: /sign in/i })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('shows an error for wrong credentials', async () => {
    renderApp('/login')
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Email'), MOCK_ADMIN.email)
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })

  it('logs in and returns to the page the user asked for', async () => {
    const { router } = renderApp('/users')
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Email'), MOCK_ADMIN.email)
    await user.type(screen.getByLabelText('Password'), MOCK_ADMIN.password)
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/users')
    expect(tokenStorage.get()).toBe(MOCK_ADMIN.token)
  })
})
