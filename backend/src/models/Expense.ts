import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IExpense extends Document {
  storeId: Types.ObjectId
  createdBy: Types.ObjectId
  date: string // YYYY-MM-DD
  amount: number
  categoryId: string
  paymentMethodId: string
  supplierId?: string
  description: string
  notes?: string
  recurringExpenseId?: string
  inventoryItemId?: string
  inventoryQuantity?: number
  createdAt: Date
  updatedAt: Date
}

const expenseSchema = new Schema<IExpense>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    categoryId: { type: String, required: true, index: true },
    paymentMethodId: { type: String, required: true, index: true },
    supplierId: { type: String, index: true },
    description: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
    recurringExpenseId: { type: String, index: true },
    inventoryItemId: { type: String, index: true },
    inventoryQuantity: { type: Number },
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

expenseSchema.index({ storeId: 1, date: -1 })
expenseSchema.index({ storeId: 1, categoryId: 1 })
expenseSchema.index({ storeId: 1, recurringExpenseId: 1, date: 1 })

export const Expense = mongoose.model<IExpense>('Expense', expenseSchema)