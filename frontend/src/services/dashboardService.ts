import { apiClient } from './apiClient'
import type { Expense } from '@/types'
import type { DashboardPeriod } from '@/utils/constants'
import type { BudgetWithUsage } from '@/types'

export interface BreakdownSlice {
  id: string
  label: string
  total: number
  percent: number
}

export interface TrendPoint {
  date: string
  label: string
  revenue: number
  expenses: number
  profit: number
}

export interface RecentTransaction {
  id: string
  kind: 'expense' | 'revenue'
  date: string
  label: string
  amount: number
}

export interface DashboardSummary {
  totalExpenses: number
  totalRevenue: number
  profitLoss: number
  expenseCount: number
  highestExpense: Expense | null
  todayExpenses: number
  monthExpenses: number
  categoryBreakdown: BreakdownSlice[]
  paymentMethodBreakdown: BreakdownSlice[]
  supplierBreakdown: BreakdownSlice[]
  trend: TrendPoint[]
  recentTransactions: RecentTransaction[]
  budgetAlerts: BudgetWithUsage[]
}

export const dashboardService = {
  async getSummary(period: DashboardPeriod, anchor: Date = new Date()): Promise<DashboardSummary> {
    const anchorStr = anchor.toISOString().split('T')[0]
    return apiClient.get<DashboardSummary>('/dashboard/summary', { period, anchor: anchorStr })
  },
}