import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IInventoryItem extends Document {
  storeId: Types.ObjectId
  name: string
  sku: string
  categoryId?: string
  unit: string
  currentStock: number
  reorderLevel: number
  createdAt: Date
  updatedAt: Date
}

const inventorySchema = new Schema<IInventoryItem>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    categoryId: { type: String, trim: true },
    unit: { type: String, required: true, default: 'pcs', trim: true },
    currentStock: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, required: true, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret: Record<string, any>) {
        ret.id = ret._id.toString()
        ret.storeId = ret.storeId?.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

inventorySchema.index({ storeId: 1, sku: 1 }, { unique: true })

export const InventoryItem = mongoose.model<IInventoryItem>('InventoryItem', inventorySchema)