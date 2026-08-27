import { z } from 'zod'

export const createPaymentMethodSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(100),
  }),
})

export const updatePaymentMethodSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    isActive: z.boolean().optional(),
  }),
})