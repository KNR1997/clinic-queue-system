import { http } from '@/lib/http'
import type { NewStaffMember, StaffChanges, StaffMember } from './types'

export const staffApi = {
  list: () => http.get<StaffMember[]>('/staff').then((r) => r.data),
  add: (details: NewStaffMember) => http.post<StaffMember>('/staff', details).then((r) => r.data),
  edit: (userId: number, changes: StaffChanges) =>
    http.patch<StaffMember>(`/staff/${userId}`, changes).then((r) => r.data),
}
