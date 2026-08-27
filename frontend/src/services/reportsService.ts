import { eachDayOfInterval, eachMonthOfInterval, endOfMonth, format, startOfMonth } from 'date-fns'
import { apiClient } from './apiClient'
import { budgetService } from './budgetService'
import type { ResolvedRange } from './dateRanges'

export type ReportType =
  | 'daily'
  | 'monthly'
  | 'category'
  | 'payment-method'
  | 'supplier'
  | 'revenue'
  | 'profit-loss'
  | 'budget'

export const REPORT_TYPE_OPTIONS: { value: ReportType; label: string }[] = [
  { value: 'daily', label: 'Daily expenses' },
  { value: 'monthly', label: 'Monthly expenses' },
  { value: 'category', label: 'Category-wise spending' },
  { value: 'payment-method', label: 'Payment-method spending' },
  { value: 'supplier', label: 'Supplier spending' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'profit-loss', label: 'Profit & loss' },
  { value: 'budget', label: 'Budget performance' },
]

export interface ReportColumn {
  key: string
  label: string
  align?: 'left' | 'right'
}

export interface ReportResult {
  columns: ReportColumn[]
  rows: Record<string, string | number>[]
  summaryLabel: string
  summaryValue: number
}

interface ServerReportData {
  expenses: any[]
  revenues: any[]
  totalExpenses: number
  totalRevenue: number
  profitLoss: number
  count: number
}

export const reportsService = {
  async getReport(type: ReportType, range: ResolvedRange): Promise<ReportResult> {
    if (type === 'budget') {
      const budgets = await budgetService.list()
      const categories = await apiClient.get<any[]>('/categories')
      const catMap = new Map(categories.map((c) => [c.id, c.name]))
      const rows = budgets.map((b) => ({
        category: catMap.get(b.categoryId) ?? 'Uncategorized',
        period: b.period,
        limit: b.limit,
        threshold: `${b.alertThreshold}%`,
      }))
      return {
        columns: [
          { key: 'category', label: 'Category' },
          { key: 'period', label: 'Period' },
          { key: 'limit', label: 'Limit', align: 'right' },
          { key: 'threshold', label: 'Alert threshold', align: 'right' },
        ],
        rows,
        summaryLabel: 'Total allocated',
        summaryValue: rows.reduce((s, r) => s + (r.limit as number), 0),
      }
    }

    const data = await apiClient.get<ServerReportData>('/reports', {
      dateFrom: range.from,
      dateTo: range.to,
    })

    const expenses = data.expenses
    const revenues = data.revenues

    switch (type) {
      case 'daily': {
        const days = eachDayOfInterval({ start: new Date(range.from), end: new Date(range.to) })
        const rows = days.map((day) => {
          const dayIso = format(day, 'yyyy-MM-dd')
          const total = expenses.filter((e) => e.date === dayIso).reduce((s, e) => s + e.amount, 0)
          return { date: format(day, 'dd MMM yyyy'), total }
        })
        return {
          columns: [{ key: 'date', label: 'Date' }, { key: 'total', label: 'Total expenses', align: 'right' }],
          rows,
          summaryLabel: 'Total for period',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'monthly': {
        const months = eachMonthOfInterval({ start: startOfMonth(new Date(range.from)), end: endOfMonth(new Date(range.to)) })
        const rows = months.map((month) => {
          const monthFrom = format(startOfMonth(month), 'yyyy-MM-dd')
          const monthTo = format(endOfMonth(month), 'yyyy-MM-dd')
          const total = expenses.filter((e) => e.date >= monthFrom && e.date <= monthTo).reduce((s, e) => s + e.amount, 0)
          return { month: format(month, 'MMM yyyy'), total }
        })
        return {
          columns: [{ key: 'month', label: 'Month' }, { key: 'total', label: 'Total expenses', align: 'right' }],
          rows,
          summaryLabel: 'Total for period',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'category': {
        const totals = new Map<string, number>()
        for (const e of expenses) {
          const label = e.categoryName || 'Uncategorized'
          totals.set(label, (totals.get(label) ?? 0) + e.amount)
        }
        const rows = [...totals.entries()]
          .map(([category, total]) => ({ category, total }))
          .sort((a, b) => b.total - a.total)
        return {
          columns: [{ key: 'category', label: 'Category' }, { key: 'total', label: 'Total spent', align: 'right' }],
          rows,
          summaryLabel: 'Total spent',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'payment-method': {
        const totals = new Map<string, number>()
        for (const e of expenses) {
          const label = e.paymentMethodName || 'Other'
          totals.set(label, (totals.get(label) ?? 0) + e.amount)
        }
        const rows = [...totals.entries()]
          .map(([method, total]) => ({ method, total }))
          .sort((a, b) => b.total - a.total)
        return {
          columns: [{ key: 'method', label: 'Payment method' }, { key: 'total', label: 'Total spent', align: 'right' }],
          rows,
          summaryLabel: 'Total spent',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'supplier': {
        const totals = new Map<string, number>()
        for (const e of expenses) {
          if (e.supplierId) {
            const label = e.supplierName || 'Unknown supplier'
            totals.set(label, (totals.get(label) ?? 0) + e.amount)
          }
        }
        const rows = [...totals.entries()]
          .map(([supplier, total]) => ({ supplier, total }))
          .sort((a, b) => b.total - a.total)
        return {
          columns: [{ key: 'supplier', label: 'Supplier' }, { key: 'total', label: 'Total spent', align: 'right' }],
          rows,
          summaryLabel: 'Total spent',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'revenue': {
        const totals = new Map<string, number>()
        for (const r of revenues) totals.set(r.source, (totals.get(r.source) ?? 0) + r.amount)
        const rows = [...totals.entries()].map(([source, total]) => ({ source, total })).sort((a, b) => b.total - a.total)
        return {
          columns: [{ key: 'source', label: 'Source' }, { key: 'total', label: 'Total revenue', align: 'right' }],
          rows,
          summaryLabel: 'Total revenue',
          summaryValue: rows.reduce((s, r) => s + (r.total as number), 0),
        }
      }
      case 'profit-loss': {
        const months = eachMonthOfInterval({ start: startOfMonth(new Date(range.from)), end: endOfMonth(new Date(range.to)) })
        const rows = months.map((month) => {
          const monthFrom = format(startOfMonth(month), 'yyyy-MM-dd')
          const monthTo = format(endOfMonth(month), 'yyyy-MM-dd')
          const exp = expenses.filter((e) => e.date >= monthFrom && e.date <= monthTo).reduce((s, e) => s + e.amount, 0)
          const rev = revenues.filter((r) => r.date >= monthFrom && r.date <= monthTo).reduce((s, r) => s + r.amount, 0)
          return { month: format(month, 'MMM yyyy'), revenue: rev, expenses: exp, profit: rev - exp }
        })
        return {
          columns: [
            { key: 'month', label: 'Month' },
            { key: 'revenue', label: 'Revenue', align: 'right' },
            { key: 'expenses', label: 'Expenses', align: 'right' },
            { key: 'profit', label: 'Profit / Loss', align: 'right' },
          ],
          rows,
          summaryLabel: 'Net profit / loss',
          summaryValue: rows.reduce((s, r) => s + (r.profit as number), 0),
        }
      }
    }
  },
}