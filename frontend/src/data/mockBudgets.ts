import type { Budget } from '@/types'
import { mockExpenses } from './mockExpenses'

const CURRENT_MONTH_PREFIX = '2026-08'

function monthSpend(categoryId: string): number {
  return mockExpenses
    .filter((e) => e.categoryId === categoryId && e.date.startsWith(CURRENT_MONTH_PREFIX))
    .reduce((sum, e) => sum + e.amount, 0)
}

// Limits are derived from actual current-month mock spend so the three budgets
// deterministically land in Healthy / Approaching / Exceeded regardless of how
// the seeded expense generator distributes amounts across months.
function limitForRatio(categoryId: string, ratio: number, floor: number): number {
  const spend = monthSpend(categoryId)
  return Math.max(Math.round((spend || floor) / ratio / 100) * 100, floor)
}

const createdAt = '2026-04-01T09:00:00.000Z'

export const mockBudgets: Budget[] = [
  {
    id: 'bud-marketing',
    categoryId: 'cat-marketing',
    period: 'monthly',
    limit: limitForRatio('cat-marketing', 0.3, 3000),
    alertThreshold: 80,
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: 'bud-office',
    categoryId: 'cat-office',
    period: 'monthly',
    limit: limitForRatio('cat-office', 0.88, 4000),
    alertThreshold: 80,
    createdAt,
    updatedAt: createdAt,
  },
  {
    id: 'bud-inventory',
    categoryId: 'cat-inventory',
    period: 'monthly',
    limit: limitForRatio('cat-inventory', 1.15, 15000),
    alertThreshold: 80,
    createdAt,
    updatedAt: createdAt,
  },
]
