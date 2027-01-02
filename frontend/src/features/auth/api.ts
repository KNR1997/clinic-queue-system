import { http } from '@/lib/http'
import type { AuthUser, LoginPayload, LoginResponse } from './types'

export const authApi = {
  login: (payload: LoginPayload) =>
    http.post<LoginResponse>('/auth/login', payload).then((r) => r.data),
  me: () => http.get<AuthUser>('/auth/me').then((r) => r.data),
}
