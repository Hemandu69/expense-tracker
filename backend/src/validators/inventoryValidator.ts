import { z } from 'zod'

export const createInventorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(100),
    sku: z.string().min(1, 'SKU is required').max(50),
    categoryId: z.string().optional().nullable(),
    unit: z.string().min(1, 'Unit is required').max(20).default('pcs'),
    currentStock: z.number().min(0).default(0),
    reorderLevel: z.number().min(0).default(0),
  }),
})

export const updateInventorySchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    sku: z.string().min(1).max(50).optional(),
    categoryId: z.string().optional().nullable(),
    unit: z.string().min(1).max(20).optional(),
    currentStock: z.number().min(0).optional(),
    reorderLevel: z.number().min(0).optional(),
  }),
})