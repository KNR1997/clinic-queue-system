import type { AuthUser } from '@/features/auth/types'
import type { User, UserRole } from '@/features/users/types'

/**
 * In-memory mock backend data. Resets on page reload.
 * Mock-only test credentials; they never reach a real server.
 */
export const MOCK_ADMIN = {
  email: 'admin@example.com',
  password: 'admin123',
  token: 'mock-token-admin',
  user: { id: 'u_admin', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
} satisfies { email: string; password: string; token: string; user: AuthUser }

const firstNames = ['Ava', 'Ben', 'Chloe', 'Dan', 'Ema', 'Finn', 'Gia', 'Hugo', 'Isla', 'Jay']
const lastNames = ['Silva', 'Perera', 'Khan', 'Nguyen', 'Smith', 'Garcia', 'Okafor']
const roles: UserRole[] = ['admin', 'editor', 'viewer']

function seed(): User[] {
  return Array.from({ length: 42 }, (_, i) => {
    const first = firstNames[i % firstNames.length]
    const last = lastNames[i % lastNames.length]
    return {
      id: `u_${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i + 1}@example.com`.toLowerCase(),
      role: roles[i % roles.length],
      status: i % 5 === 0 ? 'disabled' : 'active',
      createdAt: new Date(Date.UTC(2026, 0, 1 + i * 6)).toISOString(),
    }
  })
}

export const db = {
  users: seed(),
  reset() {
    this.users = seed()
  },
}
