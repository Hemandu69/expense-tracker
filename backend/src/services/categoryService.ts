import mongoose from 'mongoose'
import { Category } from '../models/Category.js'
import { ApiError } from '../utils/apiError.js'

export const categoryService = {
  async list(storeId: string) {
    const items = await Category.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ name: 1 })
    return items.map((i) => i.toJSON())
  },

  async getById(storeId: string, id: string) {
    const item = await Category.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Category not found.')
    return item.toJSON()
  },

  async create(storeId: string, name: string) {
    const existing = await Category.findOne({
      storeId: new mongoose.Types.ObjectId(storeId),
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
    })
    if (existing) throw ApiError.conflict('Category with this name already exists.')

    const item = await Category.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      name: name.trim(),
      isActive: true,
      isDefault: false,
    })
    return item.toJSON()
  },

  async update(storeId: string, id: string, data: { name?: string; isActive?: boolean }) {
    const item = await Category.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Category not found.')

    if (data.name) {
      const existing = await Category.findOne({
        _id: { $ne: id },
        storeId: new mongoose.Types.ObjectId(storeId),
        name: { $regex: new RegExp(`^${data.name.trim()}$`, 'i') },
      })
      if (existing) throw ApiError.conflict('Category with this name already exists.')
      item.name = data.name.trim()
    }
    if (typeof data.isActive === 'boolean') item.isActive = data.isActive

    await item.save()
    return item.toJSON()
  },

  async delete(storeId: string, id: string) {
    const item = await Category.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Category not found.')
    return { success: true }
  },
}