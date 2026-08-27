import { apiClient } from './apiClient'
import type { Budget, BudgetWithUsage, BudgetHealth } from '@/types'

export function healthFromUsage(percentUsed: number, alertThreshold: number): BudgetHealth {
  if (percentUsed >= 100) return 'exceeded'
  if (percentUsed >= alertThreshold) return 'approaching'
  return 'healthy'
}

export const budgetService = {
  async list(): Promise<Budget[]> {
    return apiClient.get<Budget[]>('/budgets')
  },

  async listWithUsage(anchor?: Date): Promise<BudgetWithUsage[]> {
    const anchorStr = anchor ? anchor.toISOString().split('T')[0] : undefined
    return apiClient.get<BudgetWithUsage[]>('/budgets/with-usage', { anchor: anchorStr })
  },

  async get(id: string): Promise<Budget> {
    return apiClient.get<Budget>(`/budgets/${id}`)
  },

  async create(dto: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'> & { createdAt?: string; updatedAt?: string }): Promise<Budget> {
    return apiClient.post<Budget>('/budgets', dto)
  },

  async update(id: string, dto: Partial<Budget>): Promise<Budget> {
    return apiClient.patch<Budget>(`/budgets/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/budgets/${id}`)
  },
}