import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IRevenue extends Document {
  storeId: Types.ObjectId
  createdBy: Types.ObjectId
  date: string // YYYY-MM-DD
  amount: number
  source: string
  description: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const revenueSchema = new Schema<IRevenue>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    source: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret: Record<string, any>) {
        ret.id = ret._id.toString()
        ret.storeId = ret.storeId?.toString()
        ret.createdBy = ret.createdBy?.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

revenueSchema.index({ storeId: 1, date: -1 })

export const Revenue = mongoose.model<IRevenue>('Revenue', revenueSchema)