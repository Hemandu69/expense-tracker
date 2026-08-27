import { apiClient } from './apiClient'
import type { User } from '@/types'

export const userService = {
  async list(): Promise<User[]> {
    return apiClient.get<User[]>('/users')
  },

  async create(dto: { name: string; email: string; password?: string; role?: string; createdAt?: string }): Promise<User> {
    return apiClient.post<User>('/users', dto)
  },

  async update(id: string, dto: Partial<User>): Promise<User> {
    return apiClient.patch<User>(`/users/${id}`, dto)
  },
}