import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { currentUserKey } from '@/features/auth/api'
import { staffApi } from './api'
import type { StaffChanges } from './types'

const staffKey = ['staff'] as const

export function useStaff() {
  return useQuery({ queryKey: staffKey, queryFn: staffApi.list })
}

export function useAddStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: staffApi.add,
    // The list is now out of date, so load it again.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKey }),
  })
}

export function useEditStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, changes }: { userId: number; changes: StaffChanges }) =>
      staffApi.edit(userId, changes),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: staffKey }),
        // Admins can edit their own name, which the header shows.
        queryClient.invalidateQueries({ queryKey: currentUserKey }),
      ]),
  })
}
