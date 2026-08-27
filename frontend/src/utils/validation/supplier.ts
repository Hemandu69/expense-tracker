import { z } from 'zod'

export const supplierFormSchema = z.object({
  name: z.string().min(1, 'Supplier name is required').max(120, 'Keep it under 120 characters'),
  contactName: z.string().max(120, 'Keep it under 120 characters').optional(),
  phone: z.string().max(20, 'Keep it under 20 characters').optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  isActive: z.boolean(),
})

export type SupplierFormValues = z.infer<typeof supplierFormSchema>
