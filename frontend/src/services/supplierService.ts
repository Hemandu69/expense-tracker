import { apiClient } from './apiClient'
import type { Supplier } from '@/types'

export interface SupplierWithSpend extends Supplier {
  totalSpend: number
  expenseCount: number
  lastExpenseDate?: string
}

export const supplierService = {
  async list(): Promise<Supplier[]> {
    return apiClient.get<Supplier[]>('/suppliers')
  },

  async listWithSpend(): Promise<SupplierWithSpend[]> {
    return apiClient.get<SupplierWithSpend[]>('/suppliers/with-spend')
  },

  async get(id: string): Promise<Supplier> {
    return apiClient.get<Supplier>(`/suppliers/${id}`)
  },

  async getWithSpend(id: string): Promise<SupplierWithSpend> {
    const list = await supplierService.listWithSpend()
    const found = list.find((s) => s.id === id)
    if (!found) {
      const basic = await supplierService.get(id)
      return { ...basic, totalSpend: 0, expenseCount: 0 }
    }
    return found
  },

  async create(dto: Omit<Supplier, 'id'> & { createdAt?: string }): Promise<Supplier> {
    return apiClient.post<Supplier>('/suppliers', dto)
  },

  async update(id: string, dto: Partial<Supplier>): Promise<Supplier> {
    return apiClient.patch<Supplier>(`/suppliers/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/suppliers/${id}`)
  },
}