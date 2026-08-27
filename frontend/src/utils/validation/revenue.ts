import { z } from 'zod'

export const revenueFormSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  amount: z.number({ message: 'Amount must be a number' }).gt(0, 'Amount must be greater than zero'),
  source: z.string().min(1, 'Source is required'),
  description: z.string().min(1, 'Description is required').max(200, 'Keep it under 200 characters'),
  notes: z.string().max(1000, 'Keep it under 1000 characters').optional(),
})

export type RevenueFormValues = z.infer<typeof revenueFormSchema>
