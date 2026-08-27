import { z } from 'zod'

export const budgetFormSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  period: z.enum(['monthly', 'quarterly', 'yearly'], { message: 'Time period is required' }),
  limit: z.number({ message: 'Limit must be a number' }).gt(0, 'Limit must be greater than zero'),
  alertThreshold: z
    .number({ message: 'Alert threshold must be a number' })
    .min(1, 'Must be at least 1%')
    .max(100, 'Must be 100% or less'),
})

export type BudgetFormValues = z.infer<typeof budgetFormSchema>
