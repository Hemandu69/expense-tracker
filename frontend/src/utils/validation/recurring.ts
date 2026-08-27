import { z } from 'zod'

export const recurringFormSchema = z
  .object({
    amount: z.number({ message: 'Amount must be a number' }).gt(0, 'Amount must be greater than zero'),
    categoryId: z.string().min(1, 'Category is required'),
    paymentMethodId: z.string().min(1, 'Payment method is required'),
    supplierId: z.string().optional(),
    description: z.string().min(1, 'Description is required').max(200, 'Keep it under 200 characters'),
    frequency: z.enum(['weekly', 'monthly', 'quarterly', 'yearly'], { message: 'Frequency is required' }),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    isActive: z.boolean(),
  })
  .refine((val) => !val.endDate || val.endDate >= val.startDate, {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  })

export type RecurringFormValues = z.infer<typeof recurringFormSchema>
