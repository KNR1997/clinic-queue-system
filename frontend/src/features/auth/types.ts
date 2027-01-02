export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}
