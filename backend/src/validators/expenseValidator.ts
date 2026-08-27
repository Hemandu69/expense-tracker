import { z } from 'zod'

export const createExpenseSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    amount: z.number().positive('Amount must be greater than zero'),
    categoryId: z.string().min(1, 'Category is required'),
    paymentMethodId: z.string().min(1, 'Payment method is required'),
    supplierId: z.string().optional().nullable(),
    description: z.string().min(1, 'Description is required').max(255),
    notes: z.string().max(1000).optional().nullable(),
    recurringExpenseId: z.string().optional().nullable(),
    inventoryItemId: z.string().optional().nullable(),
    inventoryQuantity: z.number().positive().optional().nullable(),
  }),
})

export const updateExpenseSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    amount: z.number().positive('Amount must be greater than zero').optional(),
    categoryId: z.string().min(1).optional(),
    paymentMethodId: z.string().min(1).optional(),
    supplierId: z.string().optional().nullable(),
    description: z.string().min(1).max(255).optional(),
    notes: z.string().max(1000).optional().nullable(),
    recurringExpenseId: z.string().optional().nullable(),
    inventoryItemId: z.string().optional().nullable(),
    inventoryQuantity: z.number().positive().optional().nullable(),
  }),
})

export const expenseQuerySchema = z.object({
  query: z.object({
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    categoryId: z.string().optional(),
    paymentMethodId: z.string().optional(),
    supplierId: z.string().optional(),
    amountMin: z.coerce.number().optional(),
    amountMax: z.coerce.number().optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().optional().default(50),
    sortBy: z.string().optional().default('date'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
})