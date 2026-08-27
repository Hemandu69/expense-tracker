import { z } from 'zod'

export const userFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120, 'Keep it under 120 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  role: z.enum(['owner', 'manager', 'staff'], { message: 'Role is required' }),
  isActive: z.boolean(),
})

export type UserFormValues = z.infer<typeof userFormSchema>

export const categoryFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(60, 'Keep it under 60 characters'),
  isActive: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>

export const paymentMethodFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(60, 'Keep it under 60 characters'),
  isActive: z.boolean(),
})

export type PaymentMethodFormValues = z.infer<typeof paymentMethodFormSchema>
