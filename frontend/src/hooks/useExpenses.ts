import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ExpenseFilters, expenseService } from '@/services/expenseService'
import { useUiStore } from '@/store/uiStore'
import type { Expense } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useExpenses(filters: ExpenseFilters) {
  return useQuery({
    queryKey: queryKeys.expenses.list(filters),
    queryFn: () => expenseService.search(filters),
  })
}

export function useExpense(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.expenses.detail(id ?? ''),
    queryFn: () => expenseService.get(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      return expenseService.create({ ...dto, createdAt: now, updatedAt: now })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.withUsage })
      pushToast({ variant: 'success', title: 'Expense added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not save expense', description: getErrorMessage(error) }),
  })
}

export function useUpdateExpense() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<Expense, 'id' | 'createdAt'>> }) =>
      expenseService.update(id, { ...dto, updatedAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.withUsage })
      pushToast({ variant: 'success', title: 'Expense updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update expense', description: getErrorMessage(error) }),
  })
}

export function useDeleteExpense() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (id: string) => expenseService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets.withUsage })
      pushToast({ variant: 'success', title: 'Expense deleted' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not delete expense', description: getErrorMessage(error) }),
  })
}
