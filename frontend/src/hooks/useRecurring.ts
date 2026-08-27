import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { recurringService } from '@/services/recurringService'
import { useUiStore } from '@/store/uiStore'
import type { RecurringExpense } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export type { RecurringWithSchedule } from '@/services/recurringService'

export function useRecurringWithSchedule() {
  return useQuery({ queryKey: queryKeys.recurring.withSchedule, queryFn: () => recurringService.listWithSchedule() })
}

export function useRecurringItem(id: string | undefined) {
  return useQuery({
    queryKey: ['recurring', 'detail', id],
    queryFn: () => recurringService.get(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateRecurring() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<RecurringExpense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      return recurringService.create({ ...dto, createdAt: now, updatedAt: now })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all })
      pushToast({ variant: 'success', title: 'Recurring expense created' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not create recurring expense', description: getErrorMessage(error) }),
  })
}

export function useUpdateRecurring() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<RecurringExpense, 'id' | 'createdAt'>> }) =>
      recurringService.update(id, { ...dto, updatedAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all })
      pushToast({ variant: 'success', title: 'Recurring expense updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update recurring expense', description: getErrorMessage(error) }),
  })
}

export function useToggleRecurringActive() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      recurringService.update(id, { isActive, updatedAt: new Date().toISOString() }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all })
      pushToast({ variant: 'success', title: variables.isActive ? 'Recurring expense activated' : 'Recurring expense deactivated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update status', description: getErrorMessage(error) }),
  })
}
