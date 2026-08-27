import mongoose, { Schema, Document, Types } from 'mongoose'

export type RecurringFrequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface IRecurringExpense extends Document {
  storeId: Types.ObjectId
  createdBy: Types.ObjectId
  amount: number
  categoryId: string
  paymentMethodId: string
  supplierId?: string
  description: string
  frequency: RecurringFrequency
  startDate: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
  isActive: boolean
  lastGeneratedDate?: string
  createdAt: Date
  updatedAt: Date
}

const recurringSchema = new Schema<IRecurringExpense>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    categoryId: { type: String, required: true },
    paymentMethodId: { type: String, required: true },
    supplierId: { type: String },
    description: { type: String, required: true, trim: true },
    frequency: { type: String, enum: ['weekly', 'monthly', 'quarterly', 'yearly'], default: 'monthly' },
    startDate: { type: String, required: true },
    endDate: { type: String },
    isActive: { type: Boolean, default: true },
    lastGeneratedDate: { type: String },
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

recurringSchema.index({ storeId: 1, isActive: 1 })

export const RecurringExpense = mongoose.model<IRecurringExpense>('RecurringExpense', recurringSchema)