import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type RevenueFilters, revenueService } from '@/services/revenueService'
import { useUiStore } from '@/store/uiStore'
import type { Revenue } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useRevenueList(filters: RevenueFilters) {
  return useQuery({
    queryKey: queryKeys.revenue.list(filters),
    queryFn: () => revenueService.search(filters),
  })
}

export function useRevenueItem(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.revenue.detail(id ?? ''),
    queryFn: () => revenueService.get(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateRevenue() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<Revenue, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      return revenueService.create({ ...dto, createdAt: now, updatedAt: now })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.revenue.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      pushToast({ variant: 'success', title: 'Revenue added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not save revenue', description: getErrorMessage(error) }),
  })
}

export function useUpdateRevenue() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<Revenue, 'id' | 'createdAt'>> }) =>
      revenueService.update(id, { ...dto, updatedAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.revenue.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      pushToast({ variant: 'success', title: 'Revenue updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update revenue', description: getErrorMessage(error) }),
  })
}

export function useDeleteRevenue() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (id: string) => revenueService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.revenue.all })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      pushToast({ variant: 'success', title: 'Revenue deleted' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not delete revenue', description: getErrorMessage(error) }),
  })
}
