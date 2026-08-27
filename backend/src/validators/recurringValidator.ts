import { z } from 'zod'

export const createRecurringSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be greater than zero'),
    categoryId: z.string().min(1, 'Category is required'),
    paymentMethodId: z.string().min(1, 'Payment method is required'),
    supplierId: z.string().optional().nullable(),
    description: z.string().min(1, 'Description is required').max(255),
    frequency: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format').optional().nullable(),
  }),
})

export const updateRecurringSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    amount: z.number().positive().optional(),
    categoryId: z.string().min(1).optional(),
    paymentMethodId: z.string().min(1).optional(),
    supplierId: z.string().optional().nullable(),
    description: z.string().min(1).max(255).optional(),
    frequency: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
    isActive: z.boolean().optional(),
  }),
})