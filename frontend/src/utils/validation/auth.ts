import { z } from 'zod'

export const loginFormSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>

export const registerFormSchema = z
  .object({
    storeName: z.string().min(1, 'Store name is required'),
    name: z.string().min(1, 'Your name is required'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((val) => val.password === val.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type RegisterFormValues = z.infer<typeof registerFormSchema>

export const storeConfigFormSchema = z.object({
  storeName: z.string().min(1, 'Store name is required'),
  address: z.string().optional(),
  currency: z.enum(['INR', 'USD']),
  dateFormat: z.string().min(1),
})

export type StoreConfigFormValues = z.infer<typeof storeConfigFormSchema>
