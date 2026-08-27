import { apiClient } from './apiClient'
import type { Revenue } from '@/types'

export interface RevenueFilters {
  dateFrom?: string
  dateTo?: string
  source?: string
  amountMin?: number
  amountMax?: number
  search?: string
}

export const revenueService = {
  async list(): Promise<Revenue[]> {
    return apiClient.get<Revenue[]>('/revenue', { limit: 1000 })
  },

  async get(id: string): Promise<Revenue> {
    return apiClient.get<Revenue>(`/revenue/${id}`)
  },

  async create(dto: Omit<Revenue, 'id'> & { createdAt?: string; updatedAt?: string }): Promise<Revenue> {
    return apiClient.post<Revenue>('/revenue', dto)
  },

  async update(id: string, dto: Partial<Omit<Revenue, 'id'>> & { updatedAt?: string }): Promise<Revenue> {
    return apiClient.patch<Revenue>(`/revenue/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/revenue/${id}`)
  },

  async search(filters: RevenueFilters): Promise<Revenue[]> {
    return apiClient.get<Revenue[]>('/revenue', {
      ...filters,
      limit: 1000,
    })
  },
}