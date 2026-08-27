import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ICategory extends Document {
  storeId: Types.ObjectId
  name: string
  isActive: boolean
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

const categorySchema = new Schema<ICategory>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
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

categorySchema.index({ storeId: 1, name: 1 }, { unique: true })

export const Category = mongoose.model<ICategory>('Category', categorySchema)