import { z } from 'zod'

export const createBudgetSchema = z.object({
  body: z.object({
    categoryId: z.string().min(1, 'Category is required'),
    period: z.enum(['monthly', 'quarterly', 'yearly']).default('monthly'),
    limit: z.number().positive('Budget limit must be greater than zero'),
    alertThreshold: z.number().min(1).max(100).default(80),
  }),
})

export const updateBudgetSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    limit: z.number().positive().optional(),
    alertThreshold: z.number().min(1).max(100).optional(),
    period: z.enum(['monthly', 'quarterly', 'yearly']).optional(),
  }),
})