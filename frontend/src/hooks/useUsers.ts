import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userService } from '@/services/userService'
import { useUiStore } from '@/store/uiStore'
import type { User } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useUsers() {
  return useQuery({ queryKey: queryKeys.users.all, queryFn: () => userService.list() })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<User, 'id' | 'createdAt'>) => userService.create({ ...dto, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
      pushToast({ variant: 'success', title: 'User invited' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not add user', description: getErrorMessage(error) }),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<User, 'id' | 'createdAt'>> }) => userService.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
      pushToast({ variant: 'success', title: 'User updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update user', description: getErrorMessage(error) }),
  })
}
