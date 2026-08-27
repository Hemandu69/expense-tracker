import mongoose from 'mongoose'
import { RecurringExpense, type RecurringFrequency, type IRecurringExpense } from '../models/RecurringExpense.js'
import { Expense } from '../models/Expense.js'
import { ApiError } from '../utils/apiError.js'

function formatIso(d: Date): string {
  return d.toISOString().split('T')[0]
}

function parseIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function addInterval(date: Date, freq: RecurringFrequency): Date {
  const d = new Date(date)
  if (freq === 'weekly') {
    d.setDate(d.getDate() + 7)
  } else if (freq === 'monthly') {
    d.setMonth(d.getMonth() + 1)
  } else if (freq === 'quarterly') {
    d.setMonth(d.getMonth() + 3)
  } else if (freq === 'yearly') {
    d.setFullYear(d.getFullYear() + 1)
  }
  return d
}

export const recurringService = {
  async list(storeId: string) {
    const items = await RecurringExpense.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ createdAt: -1 })
    return items.map((i) => i.toJSON())
  },

  async getById(storeId: string, id: string) {
    const item = await RecurringExpense.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Recurring expense not found.')
    return item.toJSON()
  },

  async create(storeId: string, userId: string, data: { amount: number; categoryId: string; paymentMethodId: string; supplierId?: string | null; description: string; frequency: RecurringFrequency; startDate: string; endDate?: string | null }) {
    const item = await RecurringExpense.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      createdBy: new mongoose.Types.ObjectId(userId),
      amount: data.amount,
      categoryId: data.categoryId,
      paymentMethodId: data.paymentMethodId,
      supplierId: data.supplierId || undefined,
      description: data.description.trim(),
      frequency: data.frequency,
      startDate: data.startDate,
      endDate: data.endDate || undefined,
      isActive: true,
    })

    // Immediately process to generate initial occurrences if startDate <= today
    await recurringService.processScheduleForExpense(item)

    return item.toJSON()
  },

  async update(storeId: string, id: string, data: Partial<{ amount: number; categoryId: string; paymentMethodId: string; supplierId?: string | null; description: string; frequency: RecurringFrequency; startDate: string; endDate?: string | null; isActive: boolean }>) {
    const item = await RecurringExpense.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Recurring expense not found.')

    if (typeof data.amount === 'number') item.amount = data.amount
    if (data.categoryId) item.categoryId = data.categoryId
    if (data.paymentMethodId) item.paymentMethodId = data.paymentMethodId
    if (data.supplierId !== undefined) item.supplierId = data.supplierId || undefined
    if (data.description) item.description = data.description.trim()
    if (data.frequency) item.frequency = data.frequency
    if (data.startDate) item.startDate = data.startDate
    if (data.endDate !== undefined) item.endDate = data.endDate || undefined
    if (typeof data.isActive === 'boolean') item.isActive = data.isActive

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await RecurringExpense.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Recurring expense not found.')
    return { success: true }
  },

  async processScheduleForExpense(recurring: IRecurringExpense, targetIso = formatIso(new Date())): Promise<number> {
    if (!recurring.isActive) return 0

    let current = parseIso(recurring.lastGeneratedDate ? formatIso(addInterval(parseIso(recurring.lastGeneratedDate), recurring.frequency)) : recurring.startDate)
    const targetDate = parseIso(targetIso)
    const endDate = recurring.endDate ? parseIso(recurring.endDate) : null

    let generatedCount = 0

    while (current <= targetDate && (!endDate || current <= endDate)) {
      const occurrenceDateIso = formatIso(current)

      // Idempotency check: check if an expense for this recurring ID and date already exists
      const existing = await Expense.findOne({
        storeId: recurring.storeId,
        recurringExpenseId: recurring._id.toString(),
        date: occurrenceDateIso,
      })

      if (!existing) {
        await Expense.create({
          storeId: recurring.storeId,
          createdBy: recurring.createdBy,
          date: occurrenceDateIso,
          amount: recurring.amount,
          categoryId: recurring.categoryId,
          paymentMethodId: recurring.paymentMethodId,
          supplierId: recurring.supplierId,
          description: recurring.description,
          recurringExpenseId: recurring._id.toString(),
        })
        generatedCount++
      }

      recurring.lastGeneratedDate = occurrenceDateIso
      current = addInterval(current, recurring.frequency)
    }

    await recurring.save()
    return generatedCount
  },

  async processAll(storeId?: string, targetIso = formatIso(new Date())): Promise<{ totalGenerated: number; recurringProcessed: number }> {
    const query: Record<string, any> = { isActive: true }
    if (storeId) query.storeId = new mongoose.Types.ObjectId(storeId)

    const list = await RecurringExpense.find(query)
    let totalGenerated = 0

    for (const item of list) {
      const count = await recurringService.processScheduleForExpense(item, targetIso)
      totalGenerated += count
    }

    return { totalGenerated, recurringProcessed: list.length }
  },
}