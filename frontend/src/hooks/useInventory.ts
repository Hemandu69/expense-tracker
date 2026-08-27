import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { inventoryService } from '@/services/inventoryService'
import { useUiStore } from '@/store/uiStore'
import type { InventoryItem } from '@/types'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export type { InventoryItemWithStatus } from '@/services/inventoryService'

export function useInventoryWithStatus() {
  return useQuery({ queryKey: queryKeys.inventory.withStatus, queryFn: () => inventoryService.listWithStatus() })
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (dto: Omit<InventoryItem, 'id' | 'createdAt'>) => inventoryService.create({ ...dto, createdAt: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all })
      pushToast({ variant: 'success', title: 'Inventory item added' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not add item', description: getErrorMessage(error) }),
  })
}

export function useUpdateInventoryItem() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<Omit<InventoryItem, 'id' | 'createdAt'>> }) => inventoryService.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all })
      pushToast({ variant: 'success', title: 'Inventory item updated' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not update item', description: getErrorMessage(error) }),
  })
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (id: string) => inventoryService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all })
      pushToast({ variant: 'success', title: 'Inventory item removed' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not remove item', description: getErrorMessage(error) }),
  })
}
