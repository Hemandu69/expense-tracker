import mongoose, { Schema, Document, Types } from 'mongoose'

export type BudgetPeriod = 'monthly' | 'quarterly' | 'yearly'

export interface IBudget extends Document {
  storeId: Types.ObjectId
  categoryId: string
  period: BudgetPeriod
  limit: number
  alertThreshold: number
  createdAt: Date
  updatedAt: Date
}

const budgetSchema = new Schema<IBudget>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    categoryId: { type: String, required: true },
    period: { type: String, enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' },
    limit: { type: Number, required: true, min: 0 },
    alertThreshold: { type: Number, required: true, min: 0, max: 100, default: 80 },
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

budgetSchema.index({ storeId: 1, categoryId: 1, period: 1 }, { unique: true })

export const Budget = mongoose.model<IBudget>('Budget', budgetSchema)