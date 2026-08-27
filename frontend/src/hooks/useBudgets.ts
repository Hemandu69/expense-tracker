import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { budgetService } from '@/services/budgetService'
import { useUiStore } from '@/store/uiStore'
import type { Budget } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useBudgetsWithUsage() {
  return useQuery({ queryKey: queryKeys.budgets.withUsage, queryFn: () => budgetService.listWithUsage() })
}

export function useBudget(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.budgets.detail(id ?? ''),
    queryFn: () => budgetService.get(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateBudget() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      return budgetService.create({ ...dto, createdAt: now, updatedAt: now })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all })
      pushToast({ variant: 'success', title: 'Budget created' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not create budget', description: getErrorMessage(error) }),
  })
}

export function useUpdateBudget() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<Budget, 'id' | 'createdAt'>> }) =>
      budgetService.update(id, { ...dto, updatedAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all })
      pushToast({ variant: 'success', title: 'Budget updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update budget', description: getErrorMessage(error) }),
  })
}

export function useDeleteBudget() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (id: string) => budgetService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all })
      pushToast({ variant: 'success', title: 'Budget deleted' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not delete budget', description: getErrorMessage(error) }),
  })
}
