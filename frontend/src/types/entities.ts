export interface Category {
  id: string
  name: string
  isActive: boolean
  createdAt: string
}

export interface PaymentMethod {
  id: string
  name: string
  isActive: boolean
  createdAt: string
}

export interface Supplier {
  id: string
  name: string
  contactName?: string
  phone?: string
  email?: string
  isActive: boolean
  createdAt: string
}

export interface Expense {
  id: string
  date: string
  amount: number
  categoryId: string
  paymentMethodId: string
  supplierId?: string
  description: string
  notes?: string
  recurringExpenseId?: string
  createdAt: string
  updatedAt: string
}

export interface Revenue {
  id: string
  date: string
  amount: number
  source: string
  description: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export type RecurringFrequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface RecurringExpense {
  id: string
  amount: number
  categoryId: string
  paymentMethodId: string
  supplierId?: string
  description: string
  frequency: RecurringFrequency
  startDate: string
  endDate?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type BudgetPeriod = 'monthly' | 'quarterly' | 'yearly'

export interface Budget {
  id: string
  categoryId: string
  period: BudgetPeriod
  limit: number
  alertThreshold: number
  createdAt: string
  updatedAt: string
}

export type BudgetHealth = 'healthy' | 'approaching' | 'exceeded'

export interface BudgetWithUsage extends Budget {
  spent: number
  remaining: number
  percentUsed: number
  health: BudgetHealth
}

export type UserRole = 'owner' | 'manager' | 'staff'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

export type StockStatus = 'ok' | 'low' | 'out'

export interface InventoryItem {
  id: string
  name: string
  sku: string
  categoryId?: string
  unit: string
  currentStock: number
  reorderLevel: number
  createdAt: string
}
