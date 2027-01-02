export type UserRole = 'admin' | 'editor' | 'viewer'
export type UserStatus = 'active' | 'disabled'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  createdAt: string
}

export type UserInput = Pick<User, 'name' | 'email' | 'role' | 'status'>

export interface UserListParams {
  page: number
  pageSize: number
  search?: string
}
