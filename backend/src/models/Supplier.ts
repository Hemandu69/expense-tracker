import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ISupplier extends Document {
  storeId: Types.ObjectId
  name: string
  contactName?: string
  phone?: string
  email?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const supplierSchema = new Schema<ISupplier>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true },
    contactName: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    isActive: { type: Boolean, default: true },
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

supplierSchema.index({ storeId: 1, name: 1 })

export const Supplier = mongoose.model<ISupplier>('Supplier', supplierSchema)