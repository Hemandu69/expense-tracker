import type { PaymentMethod } from '@/types'

const createdAt = '2026-01-05T09:00:00.000Z'

export const mockPaymentMethods: PaymentMethod[] = [
  { id: 'pm-cash', name: 'Cash', isActive: true, createdAt },
  { id: 'pm-upi', name: 'UPI', isActive: true, createdAt },
  { id: 'pm-debit', name: 'Debit Card', isActive: true, createdAt },
  { id: 'pm-credit', name: 'Credit Card', isActive: true, createdAt },
  { id: 'pm-bank', name: 'Bank Transfer', isActive: true, createdAt },
  { id: 'pm-other', name: 'Other', isActive: true, createdAt },
]
