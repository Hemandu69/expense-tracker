import { apiClient } from './apiClient'
import type { PaymentMethod } from '@/types'

export const paymentMethodService = {
  async list(): Promise<PaymentMethod[]> {
    return apiClient.get<PaymentMethod[]>('/payment-methods')
  },

  async get(id: string): Promise<PaymentMethod> {
    return apiClient.get<PaymentMethod>(`/payment-methods/${id}`)
  },

  async create(dto: { name: string; createdAt?: string }): Promise<PaymentMethod> {
    return apiClient.post<PaymentMethod>('/payment-methods', { name: dto.name })
  },

  async update(id: string, dto: Partial<PaymentMethod>): Promise<PaymentMethod> {
    return apiClient.patch<PaymentMethod>(`/payment-methods/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/payment-methods/${id}`)
  },
}