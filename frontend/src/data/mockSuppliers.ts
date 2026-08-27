import type { Supplier } from '@/types'

export const mockSuppliers: Supplier[] = [
  {
    id: 'sup-radhika',
    name: 'Radhika Wholesale Traders',
    contactName: 'Radhika Menon',
    phone: '+91 98450 11223',
    email: 'orders@radhikawholesale.in',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'sup-shreeganesh',
    name: 'Shree Ganesh Packaging Co.',
    contactName: 'Manoj Patil',
    phone: '+91 90040 55667',
    email: 'sales@shreeganeshpack.in',
    isActive: true,
    createdAt: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'sup-citylogistics',
    name: 'City Line Logistics',
    contactName: 'Arvind Kumar',
    phone: '+91 89393 22110',
    email: 'dispatch@citylinelogistics.in',
    isActive: true,
    createdAt: '2026-02-02T09:00:00.000Z',
  },
  {
    id: 'sup-brightspark',
    name: 'BrightSpark Electricals',
    contactName: 'Neha Joshi',
    phone: '+91 97170 88345',
    email: 'support@brightsparkelectrical.in',
    isActive: false,
    createdAt: '2026-02-18T09:00:00.000Z',
  },
]
