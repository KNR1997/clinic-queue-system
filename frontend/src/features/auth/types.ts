export type Role = 'Patient' | 'Receptionist' | 'Doctor' | 'Admin'

/** Field names match the API. */
export interface SessionUser {
  name: string
  role: Role
  doctor_id: number | null
}

export interface Credentials {
  email: string
  password: string
}
