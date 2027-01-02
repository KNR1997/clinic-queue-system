import type { Role } from '@/features/auth/types'

export type StaffRole = Exclude<Role, 'Patient'>

/** Field names match the API. */
export interface StaffMember {
  user_id: number
  name: string
  email: string
  role: StaffRole
  active: boolean
  doctor_id: number | null
  /** Only doctors have a room. */
  room: string | null
}

export interface NewStaffMember {
  name: string
  email: string
  password: string
  role: StaffRole
  /** Doctors need a room and slot length. The API rejects them for anyone else. */
  room?: string
  slot_minutes?: number
}

/** The API changes only the fields that are sent. */
export type StaffChanges = Partial<
  Pick<NewStaffMember, 'name' | 'email' | 'role' | 'room'> & { active: boolean }
>
