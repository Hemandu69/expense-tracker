import { apiClient } from './apiClient'
import type { Category } from '@/types'

export const categoryService = {
  async list(): Promise<Category[]> {
    return apiClient.get<Category[]>('/categories')
  },

  async get(id: string): Promise<Category> {
    return apiClient.get<Category>(`/categories/${id}`)
  },

  async create(dto: { name: string; createdAt?: string }): Promise<Category> {
    return apiClient.post<Category>('/categories', { name: dto.name })
  },

  async update(id: string, dto: Partial<Category>): Promise<Category> {
    return apiClient.patch<Category>(`/categories/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/categories/${id}`)
  },
}