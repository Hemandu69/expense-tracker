import type { Category } from '@/types'

const createdAt = '2026-01-05T09:00:00.000Z'

export const mockCategories: Category[] = [
  { id: 'cat-inventory', name: 'Inventory / Stock', isActive: true, createdAt },
  { id: 'cat-rent', name: 'Rent', isActive: true, createdAt },
  { id: 'cat-electricity', name: 'Electricity', isActive: true, createdAt },
  { id: 'cat-water', name: 'Water', isActive: true, createdAt },
  { id: 'cat-internet', name: 'Internet / Phone', isActive: true, createdAt },
  { id: 'cat-salaries', name: 'Salaries / Wages', isActive: true, createdAt },
  { id: 'cat-transport', name: 'Transport', isActive: true, createdAt },
  { id: 'cat-repairs', name: 'Repairs & Maintenance', isActive: true, createdAt },
  { id: 'cat-packaging', name: 'Packaging', isActive: true, createdAt },
  { id: 'cat-marketing', name: 'Marketing', isActive: true, createdAt },
  { id: 'cat-office', name: 'Office Supplies', isActive: true, createdAt },
  { id: 'cat-misc', name: 'Miscellaneous', isActive: true, createdAt },
]
