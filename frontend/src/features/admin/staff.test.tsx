import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http as mock, HttpResponse } from 'msw'
import { ADMIN, signInAs } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

const rowOf = async (name: string) => (await screen.findByText(name)).closest('tr')!

/** Records what the page sends, then lets the fake backend answer. */
function recordRequests(method: 'post' | 'patch', path: string) {
  const sent: unknown[] = []
  server.use(
    mock[method](path, async ({ request }) => {
      sent.push(await request.clone().json())
    }),
  )
  return sent
}

async function openAddForm() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add staff/ }))
  const form = within(await screen.findByRole('dialog'))
  return { user, form }
}

async function chooseRole(user: ReturnType<typeof userEvent.setup>, role: string) {
  await user.click(screen.getByLabelText('Role'))
  await user.click(await screen.findByTitle(role))
}

beforeEach(() => signInAs(ADMIN))

describe('the staff list', () => {
  it('shows each person with their role and room', async () => {
    renderApp('/admin/staff')

    const row = await rowOf('Dr Silva')
    expect(row).toHaveTextContent('silva@example.com')
    expect(row).toHaveTextContent('Doctor')
    expect(row).toHaveTextContent('3')
    expect(row).toHaveTextContent('Active')
  })

  it('offers a retry when it cannot load', async () => {
    server.use(mock.get('/api/staff', () => HttpResponse.error(), { once: true }))
    renderApp('/admin/staff')

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await rowOf('Dr Silva')).toBeInTheDocument()
  })
})

describe('adding staff', () => {
  it('adds a receptionist without doctor details', async () => {
    const sent = recordRequests('post', '/api/staff')
    renderApp('/admin/staff')
    const { user, form } = await openAddForm()
    expect(form.queryByLabelText('Room')).not.toBeInTheDocument()
    await user.type(form.getByLabelText('Name'), 'Ruwan Fernando')
    await user.type(form.getByLabelText('Email'), 'ruwan@example.com')
    await user.type(form.getByLabelText('Password'), 'correct horse')
    await user.click(form.getByRole('button', { name: 'Add' }))

    expect(await rowOf('Ruwan Fernando')).toHaveTextContent('Receptionist')
    expect(sent).toEqual([
      {
        name: 'Ruwan Fernando',
        email: 'ruwan@example.com',
        password: 'correct horse',
        role: 'Receptionist',
      },
    ])
  })

  it('asks for a room and visit length for a doctor', async () => {
    const sent = recordRequests('post', '/api/staff')
    renderApp('/admin/staff')
    const { user, form } = await openAddForm()
    await user.type(form.getByLabelText('Name'), 'Dr Perera')
    await user.type(form.getByLabelText('Email'), 'perera@example.com')
    await user.type(form.getByLabelText('Password'), 'correct horse')
    await chooseRole(user, 'Doctor')
    await user.click(form.getByRole('button', { name: 'Add' }))
    expect(await form.findByText('Enter a room')).toBeInTheDocument()
    expect(sent).toEqual([])

    await user.type(form.getByLabelText('Room'), '5')
    await user.click(form.getByRole('button', { name: 'Add' }))

    expect(await rowOf('Dr Perera')).toHaveTextContent('5')
    expect(sent).toEqual([expect.objectContaining({ room: '5', slot_minutes: 15 })])
  })

  it('keeps the form open when the email is taken', async () => {
    renderApp('/admin/staff')
    const { user, form } = await openAddForm()
    await user.type(form.getByLabelText('Name'), 'Another Silva')
    await user.type(form.getByLabelText('Email'), 'silva@example.com')
    await user.type(form.getByLabelText('Password'), 'correct horse')
    await user.click(form.getByRole('button', { name: 'Add' }))

    expect(await form.findByText('This email is already registered')).toBeInTheDocument()
    expect(form.getByLabelText('Name')).toHaveValue('Another Silva')
  })

  it('shows a problem the server found beside its field', async () => {
    server.use(
      mock.post('/api/staff', () =>
        HttpResponse.json(
          { detail: 'Invalid input', errors: [{ field: 'email', message: 'Not a real domain' }] },
          { status: 400 },
        ),
      ),
    )
    renderApp('/admin/staff')
    const { user, form } = await openAddForm()
    await user.type(form.getByLabelText('Name'), 'Ruwan Fernando')
    await user.type(form.getByLabelText('Email'), 'ruwan@clinic.local')
    await user.type(form.getByLabelText('Password'), 'correct horse')
    await user.click(form.getByRole('button', { name: 'Add' }))

    expect(await form.findByText('Not a real domain')).toBeInTheDocument()
    expect(form.getByLabelText('Email')).toBeInvalid()
  })
})

describe('editing staff', () => {
  it('changes a doctor’s room but not their role', async () => {
    const sent = recordRequests('patch', '/api/staff/2')
    renderApp('/admin/staff')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Edit Dr Silva' }))
    const form = within(await screen.findByRole('dialog'))
    expect(form.getByLabelText('Role')).toBeDisabled()
    await user.clear(form.getByLabelText('Room'))
    await user.type(form.getByLabelText('Room'), '7')
    await user.click(form.getByRole('button', { name: 'Save' }))

    await waitFor(async () => expect(await rowOf('Dr Silva')).toHaveTextContent('7'))
    expect(sent).toEqual([
      { name: 'Dr Silva', email: 'silva@example.com', role: 'Doctor', room: '7' },
    ])
  })

  it('updates the header when admins rename themselves', async () => {
    renderApp('/admin/staff')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Edit Asha Admin' }))
    const form = within(await screen.findByRole('dialog'))
    await user.clear(form.getByLabelText('Name'))
    await user.type(form.getByLabelText('Name'), 'Asha Perera')
    await user.click(form.getByRole('button', { name: 'Save' }))

    expect(await screen.findByLabelText('Account: Asha Perera')).toBeInTheDocument()
  })
})

describe('deactivating staff', () => {
  it('asks first, then allows reactivating', async () => {
    renderApp('/admin/staff')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Deactivate Dr Silva' }))
    expect(await screen.findByText('Deactivate Dr Silva?')).toBeInTheDocument()
    expect(await rowOf('Dr Silva')).toHaveTextContent('Active')
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))

    await user.click(await screen.findByRole('button', { name: 'Reactivate Dr Silva' }))

    expect(await screen.findByRole('button', { name: 'Deactivate Dr Silva' })).toBeInTheDocument()
  })

  it('explains why admins cannot deactivate themselves', async () => {
    renderApp('/admin/staff')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Deactivate Asha Admin' }))
    await user.click(await screen.findByRole('button', { name: 'Deactivate' }))

    expect(await screen.findByText('You cannot remove your own admin access')).toBeInTheDocument()
  })
})
