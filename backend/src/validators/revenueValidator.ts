import { z } from 'zod'

export const createRevenueSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    amount: z.number().positive('Amount must be greater than zero'),
    source: z.string().min(1, 'Source is required').max(100),
    description: z.string().min(1, 'Description is required').max(255),
    notes: z.string().max(1000).optional().nullable(),
  }),
})

export const updateRevenueSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    amount: z.number().positive('Amount must be greater than zero').optional(),
    source: z.string().min(1).max(100).optional(),
    description: z.string().min(1).max(255).optional(),
    notes: z.string().max(1000).optional().nullable(),
  }),
})