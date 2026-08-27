import mongoose from 'mongoose'
import { Supplier } from '../models/Supplier.js'
import { Expense } from '../models/Expense.js'
import { ApiError } from '../utils/apiError.js'

export const supplierService = {
  async list(storeId: string) {
    const items = await Supplier.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ name: 1 })
    return items.map((i) => i.toJSON())
  },

  async listWithSpend(storeId: string) {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const suppliers = await Supplier.find({ storeId: storeObjectId }).sort({ name: 1 })

    const spendAgg = await Expense.aggregate([
      { $match: { storeId: storeObjectId, supplierId: { $exists: true, $ne: '' } } },
      {
        $group: {
          _id: '$supplierId',
          totalSpend: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
    ])

    const spendMap = new Map<string, { totalSpend: number; expenseCount: number }>()
    for (const item of spendAgg) {
      if (item._id) spendMap.set(item._id.toString(), { totalSpend: item.totalSpend, expenseCount: item.expenseCount })
    }

    return suppliers.map((s) => {
      const json = s.toJSON()
      const spend = spendMap.get(json.id) || { totalSpend: 0, expenseCount: 0 }
      return {
        ...json,
        totalSpend: spend.totalSpend,
        expenseCount: spend.expenseCount,
      }
    })
  },

  async getById(storeId: string, id: string) {
    const item = await Supplier.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Supplier not found.')
    return item.toJSON()
  },

  async create(storeId: string, data: { name: string; contactName?: string | null; phone?: string | null; email?: string | null }) {
    const item = await Supplier.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      name: data.name.trim(),
      contactName: data.contactName?.trim() || undefined,
      phone: data.phone?.trim() || undefined,
      email: data.email?.toLowerCase().trim() || undefined,
      isActive: true,
    })
    return item.toJSON()
  },

  async update(storeId: string, id: string, data: { name?: string; contactName?: string | null; phone?: string | null; email?: string | null; isActive?: boolean }) {
    const item = await Supplier.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Supplier not found.')

    if (data.name) item.name = data.name.trim()
    if (data.contactName !== undefined) item.contactName = data.contactName?.trim() || undefined
    if (data.phone !== undefined) item.phone = data.phone?.trim() || undefined
    if (data.email !== undefined) item.email = data.email?.toLowerCase().trim() || undefined
    if (typeof data.isActive === 'boolean') item.isActive = data.isActive

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await Supplier.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Supplier not found.')
    return { success: true }
  },
}