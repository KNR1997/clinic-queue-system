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

export interface PatientRegistration {
  name: string
  email: string
  password: string
  phone?: string
}

export interface NewPassword {
  reset_token: string
  new_password: string
}

/** What another page can pass to the sign-in page. */
export interface SignInState {
  /** The page to open after signing in. */
  from?: string
  /** Good news to show, such as a new account. */
  notice?: string
  /** Fills in the email field. */
  email?: string
}
