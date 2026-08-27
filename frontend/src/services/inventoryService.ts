import { apiClient } from './apiClient'
import type { InventoryItem, StockStatus } from '@/types'

export interface InventoryItemWithStatus extends InventoryItem {
  status: StockStatus
}

export function computeStockStatus(item: InventoryItem): StockStatus {
  if (item.currentStock <= 0) return 'out'
  if (item.currentStock <= item.reorderLevel) return 'low'
  return 'ok'
}

export const inventoryService = {
  async list(): Promise<InventoryItem[]> {
    return apiClient.get<InventoryItem[]>('/inventory')
  },

  async listWithStatus(): Promise<InventoryItemWithStatus[]> {
    const items = await apiClient.get<InventoryItem[]>('/inventory')
    return items.map((i) => ({
      ...i,
      status: computeStockStatus(i),
    }))
  },

  async get(id: string): Promise<InventoryItem> {
    return apiClient.get<InventoryItem>(`/inventory/${id}`)
  },

  async create(dto: Omit<InventoryItem, 'id' | 'createdAt'> & { createdAt?: string }): Promise<InventoryItem> {
    return apiClient.post<InventoryItem>('/inventory', dto)
  },

  async update(id: string, dto: Partial<Omit<InventoryItem, 'id' | 'createdAt'>>): Promise<InventoryItem> {
    return apiClient.patch<InventoryItem>(`/inventory/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/inventory/${id}`)
  },
}