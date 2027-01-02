import { http } from '@/lib/http'
import type { Paginated } from '@/lib/types'
import type { User, UserInput, UserListParams } from './types'

export const usersApi = {
  list: (params: UserListParams) =>
    http.get<Paginated<User>>('/users', { params }).then((r) => r.data),
  create: (input: UserInput) => http.post<User>('/users', input).then((r) => r.data),
  update: (id: string, input: UserInput) =>
    http.put<User>(`/users/${id}`, input).then((r) => r.data),
  remove: (id: string) => http.delete<void>(`/users/${id}`).then((r) => r.data),
}
