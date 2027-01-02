import { delay, http, HttpResponse } from 'msw'
import { env } from '@/config/env'
import type { User, UserInput } from '@/features/users/types'
import { db, MOCK_ADMIN } from './db'

const api = (path: string) => `${env.apiBaseUrl}${path}`

function isAuthorized(request: Request) {
  return request.headers.get('Authorization') === `Bearer ${MOCK_ADMIN.token}`
}

const unauthorized = () => HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })

export const handlers = [
  http.post(api('/auth/login'), async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as { email?: string; password?: string }
    if (body.email === MOCK_ADMIN.email && body.password === MOCK_ADMIN.password) {
      return HttpResponse.json({ token: MOCK_ADMIN.token, user: MOCK_ADMIN.user })
    }
    return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 })
  }),

  http.get(api('/auth/me'), ({ request }) => {
    if (!isAuthorized(request)) return unauthorized()
    return HttpResponse.json(MOCK_ADMIN.user)
  }),

  http.get(api('/dashboard/stats'), async ({ request }) => {
    if (!isAuthorized(request)) return unauthorized()
    await delay(200)
    const active = db.users.filter((u) => u.status === 'active').length
    return HttpResponse.json({
      totalUsers: db.users.length,
      activeUsers: active,
      disabledUsers: db.users.length - active,
    })
  }),

  http.get(api('/users'), async ({ request }) => {
    if (!isAuthorized(request)) return unauthorized()
    await delay(250)
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10)
    const search = (url.searchParams.get('search') ?? '').toLowerCase()
    const filtered = search
      ? db.users.filter(
          (u) => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search),
        )
      : db.users
    const start = (page - 1) * pageSize
    return HttpResponse.json({
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    })
  }),

  http.post(api('/users'), async ({ request }) => {
    if (!isAuthorized(request)) return unauthorized()
    const input = (await request.json()) as UserInput
    if (db.users.some((u) => u.email === input.email)) {
      return HttpResponse.json({ message: 'Email already exists' }, { status: 409 })
    }
    const user: User = { ...input, id: `u_${Date.now()}`, createdAt: new Date().toISOString() }
    db.users.unshift(user)
    return HttpResponse.json(user, { status: 201 })
  }),

  http.put(api('/users/:id'), async ({ request, params }) => {
    if (!isAuthorized(request)) return unauthorized()
    const input = (await request.json()) as UserInput
    const idx = db.users.findIndex((u) => u.id === params.id)
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    db.users[idx] = { ...db.users[idx], ...input }
    return HttpResponse.json(db.users[idx])
  }),

  http.delete(api('/users/:id'), ({ request, params }) => {
    if (!isAuthorized(request)) return unauthorized()
    db.users = db.users.filter((u) => u.id !== params.id)
    return new HttpResponse(null, { status: 204 })
  }),
]
