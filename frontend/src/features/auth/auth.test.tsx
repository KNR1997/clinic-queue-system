import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http as mock, HttpResponse } from 'msw'
import { http } from '@/lib/http'
import { ADMIN, CREDENTIALS, signInAs } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

const adminPage = { name: 'Administration' }
const signInButton = { name: 'Sign in' }

async function submitSignIn(password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email'), CREDENTIALS.email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', signInButton))
}

async function clickSignOut() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Account: Asha Admin' }))
  await user.click(await screen.findByText('Sign out'))
}

describe('signing in', () => {
  it('returns to the page the user asked for', async () => {
    const { router } = renderApp('/admin?day=monday')
    await submitSignIn(CREDENTIALS.password)

    expect(await screen.findByRole('heading', adminPage)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?day=monday')
  })

  it('shows the reason when it fails', async () => {
    const { router } = renderApp('/')
    await submitSignIn('wrong password')

    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
  })

  it('survives a page refresh', async () => {
    signInAs(ADMIN)
    renderApp('/')

    expect(await screen.findByRole('heading', adminPage)).toBeInTheDocument()
  })
})

describe('signing out', () => {
  beforeEach(() => signInAs(ADMIN))

  it('ends the session on the server', async () => {
    renderApp('/')
    await clickSignOut()

    expect(await screen.findByRole('button', signInButton)).toBeInTheDocument()
    await expect(http.get('/sessions/current')).rejects.toMatchObject({
      response: { status: 401 },
    })
  })

  it('warns when the server did not end the session', async () => {
    server.use(mock.delete('/api/sessions/current', () => HttpResponse.error()))
    renderApp('/')
    await clickSignOut()

    expect(await screen.findByText(/You are still signed in/)).toBeInTheDocument()
    expect(screen.getByRole('heading', adminPage)).toBeInTheDocument()
  })
})

describe('losing access', () => {
  beforeEach(() => signInAs(ADMIN))

  it('goes to sign-in when the session has expired', async () => {
    server.use(mock.get('/api/staff', () => new HttpResponse(null, { status: 401 })))
    renderApp('/')
    await screen.findByRole('heading', adminPage)

    await act(() => http.get('/staff').catch(() => {}))

    expect(await screen.findByRole('button', signInButton)).toBeInTheDocument()
  })

  it('offers a retry when the server cannot be reached', async () => {
    server.use(
      mock.get('/api/sessions/current', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    renderApp('/')

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', adminPage)).toBeInTheDocument()
  })
})
