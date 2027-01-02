import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { tokenStorage } from '@/lib/tokenStorage'
import { MOCK_ADMIN } from '@/mocks/db'
import { renderApp } from '@/test/renderApp'

describe('users page', () => {
  beforeEach(() => tokenStorage.set(MOCK_ADMIN.token))

  it('lists users from the API with a total', async () => {
    renderApp('/users')
    expect(await screen.findByText('42 users')).toBeInTheDocument()
    expect(screen.getByText('Ava Silva')).toBeInTheDocument()
  })

  it('filters by search term', async () => {
    renderApp('/users')
    const user = userEvent.setup()
    await screen.findByText('42 users')
    await user.type(screen.getByPlaceholderText('Search name or email'), 'hugo{Enter}')
    expect(await screen.findByText(/^[1-9] users$/)).toBeInTheDocument()
    const rows = within(document.querySelector('.ant-table-tbody')!).getAllByRole('row')
    rows.forEach((row) => expect(row).toHaveTextContent(/hugo/i))
  })

  it('creates a user through the drawer', async () => {
    renderApp('/users')
    const user = userEvent.setup()
    await screen.findByText('42 users')
    await user.click(screen.getByRole('button', { name: /new user/i }))
    await user.type(await screen.findByLabelText('Name'), 'Zed Test')
    await user.type(screen.getByLabelText('Email'), 'zed@example.com')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('43 users')).toBeInTheDocument()
    expect(screen.getByText('Zed Test')).toBeInTheDocument()
  })
})
