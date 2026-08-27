import type { User } from '@/types'

export const mockUsers: User[] = [
  {
    id: 'user-owner',
    name: 'Ananya Kulkarni',
    email: 'ananya@storefront.in',
    role: 'owner',
    isActive: true,
    createdAt: '2026-01-01T09:00:00.000Z',
  },
  {
    id: 'user-manager',
    name: 'Rahul Verma',
    email: 'rahul@storefront.in',
    role: 'manager',
    isActive: true,
    createdAt: '2026-02-14T09:00:00.000Z',
  },
  {
    id: 'user-staff',
    name: 'Simran Kaur',
    email: 'simran@storefront.in',
    role: 'staff',
    isActive: false,
    createdAt: '2026-05-03T09:00:00.000Z',
  },
]

export const CURRENT_USER_ID = 'user-owner'
