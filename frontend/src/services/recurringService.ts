import { addMonths, addWeeks, addYears, format, isAfter, isBefore, parseISO } from 'date-fns'
import { apiClient } from './apiClient'
import type { RecurringExpense, RecurringFrequency } from '@/types'

export type RecurringStatus = 'active' | 'paused' | 'ended'

export interface RecurringWithSchedule extends RecurringExpense {
  nextRunDate: string | null
  status: RecurringStatus
}

function advanceBy(date: Date, frequency: RecurringFrequency): Date {
  switch (frequency) {
    case 'weekly':
      return addWeeks(date, 1)
    case 'monthly':
      return addMonths(date, 1)
    case 'quarterly':
      return addMonths(date, 3)
    case 'yearly':
      return addYears(date, 1)
  }
}

export function computeNextRun(item: RecurringExpense, now = new Date()): string | null {
  const start = parseISO(item.startDate)
  const end = item.endDate ? parseISO(item.endDate) : null
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (end && isBefore(end, today)) return null

  let cursor = start
  while (isBefore(cursor, today)) {
    cursor = advanceBy(cursor, item.frequency)
  }

  if (end && isAfter(cursor, end)) return null
  return format(cursor, 'yyyy-MM-dd')
}

export function computeRecurringStatus(item: RecurringExpense, now = new Date()): RecurringStatus {
  if (!item.isActive) return 'paused'
  if (item.endDate && parseISO(item.endDate) < now) return 'ended'
  return 'active'
}

export const recurringService = {
  async list(): Promise<RecurringExpense[]> {
    return apiClient.get<RecurringExpense[]>('/recurring-expenses')
  },

  async listWithSchedule(): Promise<RecurringWithSchedule[]> {
    const list = await apiClient.get<RecurringExpense[]>('/recurring-expenses')
    return list.map((item) => ({
      ...item,
      nextRunDate: computeNextRun(item),
      status: computeRecurringStatus(item),
    }))
  },

  async get(id: string): Promise<RecurringExpense> {
    return apiClient.get<RecurringExpense>(`/recurring-expenses/${id}`)
  },

  async create(dto: Omit<RecurringExpense, 'id' | 'createdAt' | 'updatedAt'> & { createdAt?: string; updatedAt?: string }): Promise<RecurringExpense> {
    return apiClient.post<RecurringExpense>('/recurring-expenses', dto)
  },

  async update(id: string, dto: Partial<Omit<RecurringExpense, 'id'>> & { updatedAt?: string }): Promise<RecurringExpense> {
    return apiClient.patch<RecurringExpense>(`/recurring-expenses/${id}`, dto)
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/recurring-expenses/${id}`)
  },

  async process(targetDate?: string): Promise<{ totalGenerated: number; recurringProcessed: number }> {
    return apiClient.post('/recurring-expenses/process', { targetDate })
  },
}