import mongoose from 'mongoose'
import { InventoryItem, type IInventoryItem } from '../models/InventoryItem.js'
import { ApiError } from '../utils/apiError.js'

export type StockStatus = 'ok' | 'low' | 'out'

export interface InventoryItemWithStatus {
  id: string
  name: string
  sku: string
  categoryId?: string
  unit: string
  currentStock: number
  reorderLevel: number
  status: StockStatus
  createdAt: string
  updatedAt: string
}

function computeStatus(item: IInventoryItem): StockStatus {
  if (item.currentStock <= 0) return 'out'
  if (item.currentStock <= item.reorderLevel) return 'low'
  return 'ok'
}

export const inventoryService = {
  async list(storeId: string): Promise<InventoryItemWithStatus[]> {
    const items = await InventoryItem.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ name: 1 })
    return items.map((item) => {
      const json = item.toJSON() as any
      return {
        ...json,
        id: json.id,
        status: computeStatus(item),
      }
    })
  },

  async getById(storeId: string, id: string): Promise<InventoryItemWithStatus> {
    const item = await InventoryItem.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Inventory item not found.')
    const json = item.toJSON() as any
    return {
      ...json,
      id: json.id,
      status: computeStatus(item),
    }
  },

  async create(storeId: string, data: { name: string; sku: string; categoryId?: string | null; unit?: string; currentStock?: number; reorderLevel?: number }) {
    const existing = await InventoryItem.findOne({
      storeId: new mongoose.Types.ObjectId(storeId),
      sku: { $regex: new RegExp(`^${data.sku.trim()}$`, 'i') },
    })
    if (existing) throw ApiError.conflict('An inventory item with this SKU already exists.')

    const item = await InventoryItem.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      name: data.name.trim(),
      sku: data.sku.trim(),
      categoryId: data.categoryId?.trim() || undefined,
      unit: data.unit?.trim() || 'pcs',
      currentStock: data.currentStock ?? 0,
      reorderLevel: data.reorderLevel ?? 0,
    })
    const json = item.toJSON() as any
    return {
      ...json,
      id: json.id,
      status: computeStatus(item),
    }
  },

  async update(storeId: string, id: string, data: Partial<{ name: string; sku: string; categoryId?: string | null; unit: string; currentStock: number; reorderLevel: number }>) {
    const item = await InventoryItem.findOne({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Inventory item not found.')

    if (data.sku) {
      const existing = await InventoryItem.findOne({
        _id: { $ne: id },
        storeId: new mongoose.Types.ObjectId(storeId),
        sku: { $regex: new RegExp(`^${data.sku.trim()}$`, 'i') },
      })
      if (existing) throw ApiError.conflict('An inventory item with this SKU already exists.')
      item.sku = data.sku.trim()
    }
    if (data.name) item.name = data.name.trim()
    if (data.categoryId !== undefined) item.categoryId = data.categoryId?.trim() || undefined
    if (data.unit) item.unit = data.unit.trim()
    if (typeof data.currentStock === 'number') item.currentStock = data.currentStock
    if (typeof data.reorderLevel === 'number') item.reorderLevel = data.reorderLevel

    await item.save()
    const json = item.toJSON() as any
    return {
      ...json,
      id: json.id,
      status: computeStatus(item),
    }
  },

  async delete(storeId: string, id: string) {
    const item = await InventoryItem.findOneAndDelete({ _id: id, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!item) throw ApiError.notFound('Inventory item not found.')
    return { success: true }
  },

  async adjustStock(storeId: string, id: string, deltaQuantity: number) {
    const item = await InventoryItem.findOneAndUpdate(
      { _id: id, storeId: new mongoose.Types.ObjectId(storeId) },
      { $inc: { currentStock: deltaQuantity } },
      { new: true }
    )
    return item
  },
}