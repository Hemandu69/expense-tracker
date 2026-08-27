import { z } from 'zod'

export const registerSchema = z.object({
  body: z.object({
    storeName: z.string().min(1, 'Store name is required').max(100),
    name: z.string().min(1, 'Name is required').max(100),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
})

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(100),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['owner', 'manager', 'staff']).default('staff'),
  }),
})

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    role: z.enum(['owner', 'manager', 'staff']).optional(),
    isActive: z.boolean().optional(),
    password: z.string().min(6).optional(),
  }),
})