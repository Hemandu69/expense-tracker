import { z } from 'zod'

export const restoreBackupSchema = z.object({
  body: z.object({
    version: z.string().optional(),
    categories: z.array(z.any({ description: 'Categories collection array' })),
    paymentMethods: z.array(z.any()).optional().default([]),
    suppliers: z.array(z.any()).optional().default([]),
    inventory: z.array(z.any()).optional().default([]),
    expenses: z.array(z.any({ description: 'Expenses collection array' })),
    revenue: z.array(z.any()).optional().default([]),
    budgets: z.array(z.any()).optional().default([]),
    recurringExpenses: z.array(z.any()).optional().default([]),
  }),
})