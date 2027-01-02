import type { Role } from '@/features/auth/types'

/** Where each role starts. All of a role's pages live under its path. */
export const homePaths: Record<Role, string> = {
  Patient: '/patient',
  Receptionist: '/reception',
  Doctor: '/doctor',
  Admin: '/admin',
}
