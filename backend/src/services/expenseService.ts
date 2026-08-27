import mongoose from 'mongoose'
import { Expense } from '../models/Expense.js'
import { inventoryService } from './inventoryService.js'
import { ApiError } from '../utils/apiError.js'

export interface ExpenseFilterParams {
  dateFrom?: string
  dateTo?: string
  categoryId?: string
  paymentMethodId?: string
  supplierId?: string
  amountMin?: number
  amountMax?: number
  search?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface CreateExpenseDTO {
  date: string
  amount: number
  categoryId: string
  paymentMethodId: string
  supplierId?: string | null
  description: string
  notes?: string | null
  recurringExpenseId?: string | null
  inventoryItemId?: string | null
  inventoryQuantity?: number | null
}

export const expenseService = {
  async list(storeId: string, filters: ExpenseFilterParams = {}) {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const query: Record<string, any> = { storeId: storeObjectId }

    if (filters.dateFrom || filters.dateTo) {
      query.date = {}
      if (filters.dateFrom) query.date.$gte = filters.dateFrom
      if (filters.dateTo) query.date.$lte = filters.dateTo
    }

    if (filters.categoryId) {
      const catIds = filters.categoryId.split(',').map((c) => c.trim()).filter(Boolean)
      if (catIds.length === 1) query.categoryId = catIds[0]
      else if (catIds.length > 1) query.categoryId = { $in: catIds }
    }

    if (filters.paymentMethodId) {
      const pmIds = filters.paymentMethodId.split(',').map((p) => p.trim()).filter(Boolean)
      if (pmIds.length === 1) query.paymentMethodId = pmIds[0]
      else if (pmIds.length > 1) query.paymentMethodId = { $in: pmIds }
    }

    if (filters.supplierId) {
      const supIds = filters.supplierId.split(',').map((s) => s.trim()).filter(Boolean)
      if (supIds.length === 1) query.supplierId = supIds[0]
      else if (supIds.length > 1) query.supplierId = { $in: supIds }
    }

    if (filters.amountMin !== undefined || filters.amountMax !== undefined) {
      query.amount = {}
      if (filters.amountMin !== undefined) query.amount.$gte = filters.amountMin
      if (filters.amountMax !== undefined) query.amount.$lte = filters.amountMax
    }

    if (filters.search && filters.search.trim()) {
      const searchRegex = new RegExp(filters.search.trim(), 'i')
      query.$or = [{ description: searchRegex }, { notes: searchRegex }]
    }

    const page = Math.max(1, filters.page || 1)
    const limit = Math.max(1, Math.min(1000, filters.limit || 50))
    const skip = (page - 1) * limit

    const sortField = filters.sortBy || 'date'
    const sortDirection = filters.sortOrder === 'asc' ? 1 : -1
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection, createdAt: -1 }

    const [items, total] = await Promise.all([
      Expense.find(query).sort(sort).skip(skip).limit(limit),
      Expense.countDocuments(query),
    ])

    return {
      items: items.map((i) => i.toJSON()),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  },

  async getById(storeId: string, id: string) {
    const item = await Expense.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Expense not found.')
    return item.toJSON()
  },

  async create(storeId: string, userId: string, data: CreateExpenseDTO) {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const userObjectId = new mongoose.Types.ObjectId(userId)

    const expense = await Expense.create({
      storeId: storeObjectId,
      createdBy: userObjectId,
      date: data.date,
      amount: data.amount,
      categoryId: data.categoryId,
      paymentMethodId: data.paymentMethodId,
      supplierId: data.supplierId || undefined,
      description: data.description.trim(),
      notes: data.notes?.trim() || undefined,
      recurringExpenseId: data.recurringExpenseId || undefined,
      inventoryItemId: data.inventoryItemId || undefined,
      inventoryQuantity: data.inventoryQuantity || undefined,
    })

    // If an inventory item was purchased and quantity specified, update inventory stock
    if (data.inventoryItemId && data.inventoryQuantity && data.inventoryQuantity > 0) {
      await inventoryService.adjustStock(storeId, data.inventoryItemId, data.inventoryQuantity)
    }

    return expense.toJSON()
  },

  async update(storeId: string, id: string, data: Partial<CreateExpenseDTO>) {
    const item = await Expense.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Expense not found.')

    // If inventory quantity changed on this expense
    if (item.inventoryItemId && data.inventoryQuantity !== undefined && data.inventoryQuantity !== item.inventoryQuantity) {
      const diff = (data.inventoryQuantity || 0) - (item.inventoryQuantity || 0)
      if (diff !== 0) {
        await inventoryService.adjustStock(storeId, item.inventoryItemId, diff)
      }
    }

    if (data.date) item.date = data.date
    if (typeof data.amount === 'number') item.amount = data.amount
    if (data.categoryId) item.categoryId = data.categoryId
    if (data.paymentMethodId) item.paymentMethodId = data.paymentMethodId
    if (data.supplierId !== undefined) item.supplierId = data.supplierId || undefined
    if (data.description) item.description = data.description.trim()
    if (data.notes !== undefined) item.notes = data.notes?.trim() || undefined
    if (data.recurringExpenseId !== undefined) item.recurringExpenseId = data.recurringExpenseId || undefined
    if (data.inventoryItemId !== undefined) item.inventoryItemId = data.inventoryItemId || undefined
    if (data.inventoryQuantity !== undefined) item.inventoryQuantity = data.inventoryQuantity || undefined

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await Expense.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Expense not found.')

    // Rollback stock if inventory quantity was added with this expense
    if (item.inventoryItemId && item.inventoryQuantity) {
      await inventoryService.adjustStock(storeId, item.inventoryItemId, -item.inventoryQuantity)
    }

    return { success: true }
  },
}