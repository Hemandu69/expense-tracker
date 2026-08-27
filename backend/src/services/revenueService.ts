import mongoose from 'mongoose'
import { Revenue } from '../models/Revenue.js'
import { ApiError } from '../utils/apiError.js'
import { escapeRegex } from '../utils/sanitize.js'

export interface RevenueFilterParams {
  dateFrom?: string
  dateTo?: string
  source?: string
  amountMin?: number
  amountMax?: number
  search?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface CreateRevenueDTO {
  date: string
  amount: number
  source: string
  description: string
  notes?: string | null
}

export const revenueService = {
  async list(storeId: string, filters: RevenueFilterParams = {}) {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const query: Record<string, any> = { storeId: storeObjectId }

    if (filters.dateFrom || filters.dateTo) {
      query.date = {}
      if (filters.dateFrom) query.date.$gte = filters.dateFrom
      if (filters.dateTo) query.date.$lte = filters.dateTo
    }

    if (filters.source) {
      query.source = { $regex: new RegExp(escapeRegex(filters.source.trim()), 'i') }
    }

    if (filters.amountMin !== undefined || filters.amountMax !== undefined) {
      query.amount = {}
      if (filters.amountMin !== undefined) query.amount.$gte = filters.amountMin
      if (filters.amountMax !== undefined) query.amount.$lte = filters.amountMax
    }

    if (filters.search && filters.search.trim()) {
      const searchRegex = new RegExp(escapeRegex(filters.search.trim()), 'i')
      query.$or = [{ description: searchRegex }, { source: searchRegex }, { notes: searchRegex }]
    }

    const page = Math.max(1, filters.page || 1)
    const limit = Math.max(1, Math.min(500, filters.limit || 50))
    const skip = (page - 1) * limit

    const sortField = filters.sortBy || 'date'
    const sortDirection = filters.sortOrder === 'asc' ? 1 : -1
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection, createdAt: -1 }

    const [items, total] = await Promise.all([
      Revenue.find(query).sort(sort).skip(skip).limit(limit),
      Revenue.countDocuments(query),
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
    const item = await Revenue.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Revenue not found.')
    return item.toJSON()
  },

  async create(storeId: string, userId: string, data: CreateRevenueDTO) {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const userObjectId = new mongoose.Types.ObjectId(userId)

    const revenue = await Revenue.create({
      storeId: storeObjectId,
      createdBy: userObjectId,
      date: data.date,
      amount: data.amount,
      source: data.source.trim(),
      description: data.description.trim(),
      notes: data.notes?.trim() || undefined,
    })
    return revenue.toJSON()
  },

  async update(storeId: string, id: string, data: Partial<CreateRevenueDTO>) {
    const item = await Revenue.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Revenue not found.')

    if (data.date) item.date = data.date
    if (typeof data.amount === 'number') item.amount = data.amount
    if (data.source) item.source = data.source.trim()
    if (data.description) item.description = data.description.trim()
    if (data.notes !== undefined) item.notes = data.notes?.trim() || undefined

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await Revenue.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Revenue not found.')
    return { success: true }
  },
}