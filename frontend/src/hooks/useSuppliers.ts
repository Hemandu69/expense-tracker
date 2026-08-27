import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supplierService } from '@/services/supplierService'
import { useUiStore } from '@/store/uiStore'
import type { Supplier } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export type { SupplierWithSpend } from '@/services/supplierService'

export function useSuppliersWithSpend() {
  return useQuery({ queryKey: queryKeys.suppliers.withSpend, queryFn: () => supplierService.listWithSpend() })
}

export function useSupplier(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.suppliers.detail(id ?? ''),
    queryFn: () => supplierService.getWithSpend(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateSupplier() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<Supplier, 'id' | 'createdAt'>) => supplierService.create({ ...dto, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all })
      pushToast({ variant: 'success', title: 'Supplier added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not save supplier', description: getErrorMessage(error) }),
  })
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<Supplier, 'id' | 'createdAt'>> }) => supplierService.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all })
      pushToast({ variant: 'success', title: 'Supplier updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update supplier', description: getErrorMessage(error) }),
  })
}

export function useDeactivateSupplier() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (id: string) => supplierService.update(id, { isActive: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all })
      pushToast({ variant: 'success', title: 'Supplier deactivated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not deactivate supplier', description: getErrorMessage(error) }),
  })
}
