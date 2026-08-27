import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoryService } from '@/services/categoryService'
import { paymentMethodService } from '@/services/paymentMethodService'
import { useUiStore } from '@/store/uiStore'
import type { Category, PaymentMethod } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => categoryService.list(),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<Category, 'id' | 'createdAt'>) => categoryService.create({ ...dto, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
      pushToast({ variant: 'success', title: 'Category added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not add category', description: getErrorMessage(error) }),
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<Category, 'id' | 'createdAt'>> }) => categoryService.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
      pushToast({ variant: 'success', title: 'Category updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update category', description: getErrorMessage(error) }),
  })
}

export function usePaymentMethods() {
  return useQuery({
    queryKey: queryKeys.paymentMethods.all,
    queryFn: () => paymentMethodService.list(),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  })
}

export function useCreatePaymentMethod() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<PaymentMethod, 'id' | 'createdAt'>) =>
      paymentMethodService.create({ ...dto, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.paymentMethods.all })
      pushToast({ variant: 'success', title: 'Payment method added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not add payment method', description: getErrorMessage(error) }),
  })
}

export function useUpdatePaymentMethod() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<PaymentMethod, 'id' | 'createdAt'>> }) =>
      paymentMethodService.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.paymentMethods.all })
      pushToast({ variant: 'success', title: 'Payment method updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update payment method', description: getErrorMessage(error) }),
  })
}