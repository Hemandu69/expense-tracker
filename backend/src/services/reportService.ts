import mongoose from 'mongoose'
import { Expense } from '../models/Expense.js'
import { Revenue } from '../models/Revenue.js'
import { Category } from '../models/Category.js'
import { PaymentMethod } from '../models/PaymentMethod.js'
import { Supplier } from '../models/Supplier.js'
import { budgetService } from './budgetService.js'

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

export interface UnifiedTransaction {
  id: string
  date: string
  kind: 'expense' | 'revenue'
  typeLabel: 'Expense' | 'Revenue'
  description: string
  categoryOrSource: string
  paymentMethod: string
  supplier: string
  amount: number
  notes: string
}

export interface FinancialSummary {
  totalExpenses: number
  totalRevenue: number
  profitLoss: number
  expenseCount: number
  highestExpense: any | null
  todayExpenses: number
  monthExpenses: number
  categoryBreakdown: BreakdownSlice[]
  paymentMethodBreakdown: BreakdownSlice[]
  supplierBreakdown: BreakdownSlice[]
  trend: TrendPoint[]
  recentTransactions: RecentTransaction[]
  budgetAlerts: any[]
}

export interface ReportsDataResult {
  expenses: Array<{
    id: string
    date: string
    amount: number
    description: string
    notes?: string
    categoryId: string
    categoryName: string
    paymentMethodId: string
    paymentMethodName: string
    supplierId?: string
    supplierName: string
  }>
  revenues: Array<{
    id: string
    date: string
    amount: number
    source: string
    description: string
    notes?: string
  }>
  transactions: UnifiedTransaction[]
  totalExpenses: number
  totalRevenue: number
  profitLoss: number
  count: number
  totalTransactions: number
  categoryBreakdown: BreakdownSlice[]
  paymentMethodBreakdown: BreakdownSlice[]
  revenueSourceBreakdown: BreakdownSlice[]
}

interface AggregateTotalResult {
  _id: null | unknown
  total: number
}

export function resolveDateRange(period: string, anchor = new Date()): { from: string; to: string } {
  const y = anchor.getFullYear()
  const m = anchor.getMonth()
  const d = anchor.getDate()

  const pad = (n: number): string => n.toString().padStart(2, '0')
  const toIso = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

  switch (period) {
    case 'today':
      return { from: toIso(anchor), to: toIso(anchor) }
    case 'this_week': {
      const dayOfWeek = (anchor.getDay() + 6) % 7 // Monday = 0
      const start = new Date(y, m, d - dayOfWeek)
      const end = new Date(y, m, d + (6 - dayOfWeek))
      return { from: toIso(start), to: toIso(end) }
    }
    case 'this_month': {
      const start = new Date(y, m, 1)
      const end = new Date(y, m + 1, 0)
      return { from: toIso(start), to: toIso(end) }
    }
    case 'this_quarter': {
      const q = Math.floor(m / 3)
      const start = new Date(y, q * 3, 1)
      const end = new Date(y, (q + 1) * 3, 0)
      return { from: toIso(start), to: toIso(end) }
    }
    case 'this_year': {
      return { from: `${y}-01-01`, to: `${y}-12-31` }
    }
    case 'last_30_days': {
      const start = new Date(y, m, d - 29)
      return { from: toIso(start), to: toIso(anchor) }
    }
    case 'all_time':
    default:
      return { from: '2000-01-01', to: '2099-12-31' }
  }
}

export const reportService = {
  async getDashboardSummary(storeId: string, period = 'this_month', anchorDate?: string): Promise<FinancialSummary> {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const anchor = anchorDate ? new Date(anchorDate) : new Date()
    const { from, to } = resolveDateRange(period, anchor)

    const pad = (n: number): string => n.toString().padStart(2, '0')
    const todayIso = `${anchor.getFullYear()}-${pad(anchor.getMonth() + 1)}-${pad(anchor.getDate())}`
    const monthStartIso = `${anchor.getFullYear()}-${pad(anchor.getMonth() + 1)}-01`
    const monthEndIso = `${anchor.getFullYear()}-${pad(anchor.getMonth() + 1)}-${new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()}`

    const [
      periodExpenses,
      periodRevenue,
      todayExpensesAgg,
      monthExpensesAgg,
      categories,
      paymentMethods,
      suppliers,
      allPeriodExpensesForHighest,
      recentExpenses,
      recentRevenues,
      budgets,
    ] = await Promise.all([
      Expense.find({ storeId: storeObjectId, date: { $gte: from, $lte: to } }).lean(),
      Revenue.find({ storeId: storeObjectId, date: { $gte: from, $lte: to } }).lean(),
      Expense.aggregate<AggregateTotalResult>([
        { $match: { storeId: storeObjectId, date: todayIso } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate<AggregateTotalResult>([
        { $match: { storeId: storeObjectId, date: { $gte: monthStartIso, $lte: monthEndIso } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Category.find({ storeId: storeObjectId }).lean(),
      PaymentMethod.find({ storeId: storeObjectId }).lean(),
      Supplier.find({ storeId: storeObjectId }).lean(),
      Expense.findOne({ storeId: storeObjectId, date: { $gte: from, $lte: to } }).sort({ amount: -1 }).lean(),
      Expense.find({ storeId: storeObjectId }).sort({ date: -1, createdAt: -1 }).limit(8).lean(),
      Revenue.find({ storeId: storeObjectId }).sort({ date: -1, createdAt: -1 }).limit(8).lean(),
      budgetService.listWithUsage(storeId, anchorDate),
    ])

    const totalExpenses = periodExpenses.reduce((sum: number, e) => sum + (e.amount || 0), 0)
    const totalRevenue = periodRevenue.reduce((sum: number, r) => sum + (r.amount || 0), 0)
    const profitLoss = totalRevenue - totalExpenses
    const expenseCount = periodExpenses.length

    const todayExpenses = todayExpensesAgg.length > 0 ? todayExpensesAgg[0].total : 0
    const monthExpenses = monthExpensesAgg.length > 0 ? monthExpensesAgg[0].total : 0

    const catMap = new Map<string, string>(categories.map((c) => [c._id.toString(), String(c.name)]))
    const pmMap = new Map<string, string>(paymentMethods.map((p) => [p._id.toString(), String(p.name)]))
    const supMap = new Map<string, string>(suppliers.map((s) => [s._id.toString(), String(s.name)]))

    // Category breakdown
    const catTotals = new Map<string, number>()
    const pmTotals = new Map<string, number>()
    const supTotals = new Map<string, number>()

    for (const e of periodExpenses) {
      const catKey = String(e.categoryId || 'uncategorized')
      const pmKey = String(e.paymentMethodId || 'other')
      catTotals.set(catKey, (catTotals.get(catKey) || 0) + e.amount)
      pmTotals.set(pmKey, (pmTotals.get(pmKey) || 0) + e.amount)
      if (e.supplierId) {
        const supKey = String(e.supplierId)
        supTotals.set(supKey, (supTotals.get(supKey) || 0) + e.amount)
      }
    }

    const categoryBreakdown: BreakdownSlice[] = Array.from(catTotals.entries())
      .map(([id, total]): BreakdownSlice => ({
        id,
        label: String(catMap.get(id) || 'Uncategorized'),
        total,
        percent: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a: BreakdownSlice, b: BreakdownSlice) => b.total - a.total)

    const paymentMethodBreakdown: BreakdownSlice[] = Array.from(pmTotals.entries())
      .map(([id, total]): BreakdownSlice => ({
        id,
        label: String(pmMap.get(id) || 'Other'),
        total,
        percent: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a: BreakdownSlice, b: BreakdownSlice) => b.total - a.total)

    const supplierBreakdown: BreakdownSlice[] = Array.from(supTotals.entries())
      .map(([id, total]): BreakdownSlice => ({
        id,
        label: String(supMap.get(id) || 'Unknown Supplier'),
        total,
        percent: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a: BreakdownSlice, b: BreakdownSlice) => b.total - a.total)
      .slice(0, 5)

    // Daily Trend points
    const trendMap = new Map<string, { revenue: number; expenses: number }>()
    const fromDate = new Date(from)
    const toDate = new Date(to)
    const cur = new Date(fromDate)

    while (cur <= toDate) {
      const iso = `${cur.getFullYear()}-${pad(cur.getMonth() + 1)}-${pad(cur.getDate())}`
      trendMap.set(iso, { revenue: 0, expenses: 0 })
      cur.setDate(cur.getDate() + 1)
    }

    for (const e of periodExpenses) {
      const existing = trendMap.get(e.date)
      if (existing) existing.expenses += e.amount
      else trendMap.set(e.date, { revenue: 0, expenses: e.amount })
    }

    for (const r of periodRevenue) {
      const existing = trendMap.get(r.date)
      if (existing) existing.revenue += r.amount
      else trendMap.set(r.date, { revenue: r.amount, expenses: 0 })
    }

    const trend: TrendPoint[] = Array.from(trendMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, val]): TrendPoint => {
        const d = new Date(date)
        return {
          date,
          label: `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`,
          revenue: val.revenue,
          expenses: val.expenses,
          profit: val.revenue - val.expenses,
        }
      })

    // Recent Transactions
    const recentTransactions: RecentTransaction[] = [
      ...recentExpenses.map((e): RecentTransaction => ({
        id: e._id.toString(),
        kind: 'expense' as const,
        date: e.date,
        label: String(e.description || 'Expense'),
        amount: e.amount,
      })),
      ...recentRevenues.map((r): RecentTransaction => ({
        id: r._id.toString(),
        kind: 'revenue' as const,
        date: r.date,
        label: String(r.description || 'Revenue'),
        amount: r.amount,
      })),
    ]
      .sort((a: RecentTransaction, b: RecentTransaction) => b.date.localeCompare(a.date))
      .slice(0, 8)

    const budgetAlerts = budgets.filter((b) => b.health !== 'healthy').sort((a, b) => b.percentUsed - a.percentUsed)

    return {
      totalExpenses,
      totalRevenue,
      profitLoss,
      expenseCount,
      highestExpense: allPeriodExpensesForHighest ? { ...allPeriodExpensesForHighest, id: allPeriodExpensesForHighest._id.toString() } : null,
      todayExpenses,
      monthExpenses,
      categoryBreakdown,
      paymentMethodBreakdown,
      supplierBreakdown,
      trend,
      recentTransactions,
      budgetAlerts,
    }
  },

  async getReportsData(
    storeId: string,
    filters: { dateFrom?: string; dateTo?: string; categoryId?: string; paymentMethodId?: string; supplierId?: string; scope?: string }
  ): Promise<ReportsDataResult> {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const expenseQuery: Record<string, any> = { storeId: storeObjectId }
    const revenueQuery: Record<string, any> = { storeId: storeObjectId }

    if (filters.dateFrom || filters.dateTo) {
      expenseQuery.date = {}
      revenueQuery.date = {}
      if (filters.dateFrom) {
        expenseQuery.date.$gte = filters.dateFrom
        revenueQuery.date.$gte = filters.dateFrom
      }
      if (filters.dateTo) {
        expenseQuery.date.$lte = filters.dateTo
        revenueQuery.date.$lte = filters.dateTo
      }
    }

    if (filters.categoryId) expenseQuery.categoryId = filters.categoryId
    if (filters.paymentMethodId) expenseQuery.paymentMethodId = filters.paymentMethodId
    if (filters.supplierId) expenseQuery.supplierId = filters.supplierId

    const [rawExpenses, rawRevenues, categories, paymentMethods, suppliers] = await Promise.all([
      Expense.find(expenseQuery).sort({ date: -1, createdAt: -1 }).lean(),
      Revenue.find(revenueQuery).sort({ date: -1, createdAt: -1 }).lean(),
      Category.find({ storeId: storeObjectId }).lean(),
      PaymentMethod.find({ storeId: storeObjectId }).lean(),
      Supplier.find({ storeId: storeObjectId }).lean(),
    ])

    const catMap = new Map<string, string>(categories.map((c) => [c._id.toString(), String(c.name)]))
    const pmMap = new Map<string, string>(paymentMethods.map((p) => [p._id.toString(), String(p.name)]))
    const supMap = new Map<string, string>(suppliers.map((s) => [s._id.toString(), String(s.name)]))

    const expenses = rawExpenses.map((e) => ({
      id: e._id.toString(),
      date: e.date,
      amount: e.amount,
      description: String(e.description || 'Expense'),
      notes: e.notes ? String(e.notes) : undefined,
      categoryId: e.categoryId ? String(e.categoryId) : 'uncategorized',
      categoryName: catMap.get(String(e.categoryId)) || 'Uncategorized',
      paymentMethodId: e.paymentMethodId ? String(e.paymentMethodId) : 'other',
      paymentMethodName: pmMap.get(String(e.paymentMethodId)) || 'Other',
      supplierId: e.supplierId ? String(e.supplierId) : undefined,
      supplierName: e.supplierId ? supMap.get(String(e.supplierId)) || '—' : '—',
    }))

    const revenues = rawRevenues.map((r) => ({
      id: r._id.toString(),
      date: r.date,
      amount: r.amount,
      source: String(r.source || 'General Sales'),
      description: String(r.description || 'Revenue'),
      notes: r.notes ? String(r.notes) : undefined,
    }))

    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
    const totalRevenue = revenues.reduce((sum, r) => sum + (r.amount || 0), 0)
    const profitLoss = totalRevenue - totalExpenses

    // Category Breakdown
    const catTotals = new Map<string, number>()
    for (const e of expenses) {
      catTotals.set(e.categoryName, (catTotals.get(e.categoryName) || 0) + e.amount)
    }
    const categoryBreakdown: BreakdownSlice[] = Array.from(catTotals.entries())
      .map(([label, total]) => ({
        id: label,
        label,
        total,
        percent: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)

    // Payment Method Breakdown
    const pmTotals = new Map<string, number>()
    for (const e of expenses) {
      pmTotals.set(e.paymentMethodName, (pmTotals.get(e.paymentMethodName) || 0) + e.amount)
    }
    const paymentMethodBreakdown: BreakdownSlice[] = Array.from(pmTotals.entries())
      .map(([label, total]) => ({
        id: label,
        label,
        total,
        percent: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)

    // Revenue Source Breakdown
    const revSourceTotals = new Map<string, number>()
    for (const r of revenues) {
      revSourceTotals.set(r.source, (revSourceTotals.get(r.source) || 0) + r.amount)
    }
    const revenueSourceBreakdown: BreakdownSlice[] = Array.from(revSourceTotals.entries())
      .map(([label, total]) => ({
        id: label,
        label,
        total,
        percent: totalRevenue > 0 ? Math.round((total / totalRevenue) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)

    // Unified Chronological Transactions
    const transactions: UnifiedTransaction[] = [
      ...expenses.map((e): UnifiedTransaction => ({
        id: e.id,
        date: e.date,
        kind: 'expense' as const,
        typeLabel: 'Expense' as const,
        description: e.description,
        categoryOrSource: e.categoryName,
        paymentMethod: e.paymentMethodName,
        supplier: e.supplierName,
        amount: e.amount,
        notes: e.notes || '',
      })),
      ...revenues.map((r): UnifiedTransaction => ({
        id: r.id,
        date: r.date,
        kind: 'revenue' as const,
        typeLabel: 'Revenue' as const,
        description: r.description,
        categoryOrSource: r.source,
        paymentMethod: '—',
        supplier: '—',
        amount: r.amount,
        notes: r.notes || '',
      })),
    ].sort((a, b) => b.date.localeCompare(a.date))

    return {
      expenses,
      revenues,
      transactions,
      totalExpenses,
      totalRevenue,
      profitLoss,
      count: expenses.length,
      totalTransactions: transactions.length,
      categoryBreakdown,
      paymentMethodBreakdown,
      revenueSourceBreakdown,
    }
  },
}