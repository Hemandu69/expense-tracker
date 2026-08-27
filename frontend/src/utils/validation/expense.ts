import { z } from 'zod'

export const expenseFormSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  amount: z.number({ message: 'Amount must be a number' }).gt(0, 'Amount must be greater than zero'),
  categoryId: z.string().min(1, 'Category is required'),
  paymentMethodId: z.string().min(1, 'Payment method is required'),
  supplierId: z.string().optional(),
  description: z.string().min(1, 'Description is required').max(200, 'Keep it under 200 characters'),
  notes: z.string().max(1000, 'Keep it under 1000 characters').optional(),
})

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>
