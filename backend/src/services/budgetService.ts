import mongoose from 'mongoose'
import { Budget, type BudgetPeriod } from '../models/Budget.js'
import { Expense } from '../models/Expense.js'
import { ApiError } from '../utils/apiError.js'

export type BudgetHealth = 'healthy' | 'approaching' | 'exceeded'

export interface BudgetWithUsage {
  id: string
  categoryId: string
  period: BudgetPeriod
  limit: number
  alertThreshold: number
  spent: number
  remaining: number
  percentUsed: number
  health: BudgetHealth
  createdAt: string
  updatedAt: string
}

function getPeriodRange(period: BudgetPeriod, anchor = new Date()): { from: string; to: string } {
  const year = anchor.getFullYear()
  const month = anchor.getMonth()

  if (period === 'monthly') {
    const startDate = new Date(year, month, 1)
    const endDate = new Date(year, month + 1, 0)
    return {
      from: startDate.toISOString().split('T')[0],
      to: endDate.toISOString().split('T')[0],
    }
  }

  if (period === 'quarterly') {
    const quarter = Math.floor(month / 3)
    const startDate = new Date(year, quarter * 3, 1)
    const endDate = new Date(year, (quarter + 1) * 3, 0)
    return {
      from: startDate.toISOString().split('T')[0],
      to: endDate.toISOString().split('T')[0],
    }
  }

  return {
    from: `${year}-01-01`,
    to: `${year}-12-31`,
  }
}

export const budgetService = {
  async list(storeId: string) {
    const items = await Budget.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ createdAt: 1 })
    return items.map((i) => i.toJSON())
  },

  async listWithUsage(storeId: string, anchorDate?: string): Promise<BudgetWithUsage[]> {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const anchor = anchorDate ? new Date(anchorDate) : new Date()
    const budgets = await Budget.find({ storeId: storeObjectId })

    const result: BudgetWithUsage[] = []

    for (const budget of budgets) {
      const { from, to } = getPeriodRange(budget.period, anchor)

      const spendAgg = await Expense.aggregate([
        {
          $match: {
            storeId: storeObjectId,
            categoryId: budget.categoryId,
            date: { $gte: from, $lte: to },
          },
        },
        {
          $group: {
            _id: null,
            totalSpent: { $sum: '$amount' },
          },
        },
      ])

      const spent = spendAgg.length > 0 ? spendAgg[0].totalSpent : 0
      const remaining = Math.max(0, budget.limit - spent)
      const percentUsed = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0

      let health: BudgetHealth = 'healthy'
      if (spent >= budget.limit) {
        health = 'exceeded'
      } else if (percentUsed >= budget.alertThreshold) {
        health = 'approaching'
      }

      const json = budget.toJSON() as any
      result.push({
        ...json,
        id: json.id,
        spent,
        remaining,
        percentUsed,
        health,
      })
    }

    return result
  },

  async getById(storeId: string, id: string) {
    const item = await Budget.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Budget not found.')
    return item.toJSON()
  },

  async create(storeId: string, data: { categoryId: string; period: BudgetPeriod; limit: number; alertThreshold: number }) {
    const existing = await Budget.findOne({
      storeId: new mongoose.Types.ObjectId(storeId),
      categoryId: data.categoryId,
      period: data.period,
    })
    if (existing) throw ApiError.conflict('A budget for this category and period already exists.')

    const item = await Budget.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      categoryId: data.categoryId,
      period: data.period,
      limit: data.limit,
      alertThreshold: data.alertThreshold,
    })
    return item.toJSON()
  },

  async update(storeId: string, id: string, data: Partial<{ limit: number; alertThreshold: number; period: BudgetPeriod }>) {
    const item = await Budget.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Budget not found.')

    if (data.limit !== undefined) item.limit = data.limit
    if (data.alertThreshold !== undefined) item.alertThreshold = data.alertThreshold
    if (data.period) item.period = data.period

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await Budget.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Budget not found.')
    return { success: true }
  },
}