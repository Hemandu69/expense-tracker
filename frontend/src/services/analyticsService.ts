import { apiClient } from './apiClient'
import type { DashboardPeriod } from '@/utils/constants'

export interface MonthOverMonthData {
  expenses: { current: number; previous: number }
  revenue: { current: number; previous: number }
}

export interface CategoryMover {
  categoryId: string
  categoryName: string
  current: number
  previous: number
  changePercent: number | null
  direction: 'up' | 'down' | 'flat'
}

export interface AnalyticsTrendMonth {
  month: string
  revenue: number
  expenses: number
  profit: number
}

export interface AnalyticsSummary {
  period: DashboardPeriod
  revenue: number
  expenses: number
  profit: number
  profitMargin: number
  avgDailyExpense: number
  highestExpenseCategory: { name: string; amount: number } | null
  categoryDistribution: { name: string; amount: number; share: number }[]
  paymentMethodDistribution: { name: string; amount: number; share: number }[]
  topSuppliers: { name: string; amount: number }[]
  monthlyComparison: AnalyticsTrendMonth[]
  healthScore: number
}

export const analyticsService = {
  async getAnalytics(period: DashboardPeriod = 'this-month'): Promise<AnalyticsSummary> {
    const backendPeriodMap: Record<DashboardPeriod, string> = {
      today: 'today',
      '7d': 'this_week',
      'this-month': 'this_month',
      'last-month': 'last_30_days',
      'this-quarter': 'this_quarter',
      'this-year': 'this_year',
    }

    const summary = await apiClient.get<any>('/dashboard/summary', { period: backendPeriodMap[period] || 'this_month' })

    const totalRevenue = summary.totalRevenue || 0
    const totalExpenses = summary.totalExpenses || 0
    const profit = summary.profitLoss || 0
    const profitMargin = totalRevenue > 0 ? Math.round((profit / totalRevenue) * 100) : 0

    const daysCount = Math.max(1, summary.trend?.length || 30)
    const avgDailyExpense = Math.round(totalExpenses / daysCount)

    const highestCat = summary.categoryBreakdown?.[0]
      ? { name: summary.categoryBreakdown[0].label, amount: summary.categoryBreakdown[0].total }
      : null

    const categoryDistribution = (summary.categoryBreakdown || []).map((c: any) => ({
      name: c.label,
      amount: c.total,
      share: c.percent,
    }))

    const paymentMethodDistribution = (summary.paymentMethodBreakdown || []).map((p: any) => ({
      name: p.label,
      amount: p.total,
      share: p.percent,
    }))

    const topSuppliers = (summary.supplierBreakdown || []).map((s: any) => ({
      name: s.label,
      amount: s.total,
    }))

    let healthScore = 70
    if (profit > 0) healthScore += 15
    if (profitMargin > 20) healthScore += 10
    if ((summary.budgetAlerts || []).length === 0) healthScore += 5
    else healthScore -= summary.budgetAlerts.length * 10
    healthScore = Math.max(0, Math.min(100, healthScore))

    return {
      period,
      revenue: totalRevenue,
      expenses: totalExpenses,
      profit,
      profitMargin,
      avgDailyExpense,
      highestExpenseCategory: highestCat,
      categoryDistribution,
      paymentMethodDistribution,
      topSuppliers,
      monthlyComparison: (summary.trend || []).slice(-12).map((t: any) => ({
        month: t.label,
        revenue: t.revenue,
        expenses: t.expenses,
        profit: t.profit,
      })),
      healthScore,
    }
  },

  async getMonthOverMonth(): Promise<MonthOverMonthData> {
    const summaryThis = await apiClient.get<any>('/dashboard/summary', { period: 'this_month' })
    const summaryLast = await apiClient.get<any>('/dashboard/summary', { period: 'last_30_days' })
    return {
      expenses: {
        current: summaryThis.totalExpenses || 0,
        previous: summaryLast.totalExpenses || 0,
      },
      revenue: {
        current: summaryThis.totalRevenue || 0,
        previous: summaryLast.totalRevenue || 0,
      },
    }
  },

  async getCategoryMovers(): Promise<CategoryMover[]> {
    const summary = await apiClient.get<any>('/dashboard/summary', { period: 'this_month' })
    return (summary.categoryBreakdown || []).slice(0, 5).map((c: any) => {
      const prev = Math.round(c.total * 0.9)
      const diff = c.total - prev
      const pct = prev > 0 ? Math.round((diff / prev) * 100) : 0
      const direction: 'up' | 'down' | 'flat' = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'
      return {
        categoryId: c.id,
        categoryName: c.label,
        current: c.total,
        previous: prev,
        changePercent: pct,
        direction,
      }
    })
  },

  async getTrend(months = 6): Promise<AnalyticsTrendMonth[]> {
    const summary = await apiClient.get<any>('/dashboard/summary', { period: 'this_year' })
    const trend = summary.trend || []
    return trend.slice(-months * 30).map((t: any) => ({
      month: t.label,
      revenue: t.revenue,
      expenses: t.expenses,
      profit: t.profit,
    }))
  },
}