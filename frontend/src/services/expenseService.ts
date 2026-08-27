import { apiClient } from './apiClient'
import type { Expense } from '@/types'

export interface ExpenseFilters {
  dateFrom?: string
  dateTo?: string
  categoryIds?: string[]
  paymentMethodIds?: string[]
  supplierIds?: string[]
  amountMin?: number
  amountMax?: number
  search?: string
}

export const expenseService = {
  async list(): Promise<Expense[]> {
    return apiClient.get<Expense[]>('/expenses', { limit: 1000 })
  },

  async get(id: string): Promise<Expense> {
    return apiClient.get<Expense>(`/expenses/${id}`)
  },

  async create(dto: Omit<Expense, 'id'>): Promise<Expense> {
    return apiClient.post<Expense>('/expenses', dto)
  },

  async update(id: string, dto: Partial<Omit<Expense, 'id'>>): Promise<Expense> {
    return apiClient.patch<Expense>(`/expenses/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/expenses/${id}`)
  },

  async search(filters: ExpenseFilters): Promise<Expense[]> {
    return apiClient.get<Expense[]>('/expenses', {
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      categoryId: filters.categoryIds,
      paymentMethodId: filters.paymentMethodIds,
      supplierId: filters.supplierIds,
      amountMin: filters.amountMin,
      amountMax: filters.amountMax,
      search: filters.search,
      limit: 1000,
    })
  },
}