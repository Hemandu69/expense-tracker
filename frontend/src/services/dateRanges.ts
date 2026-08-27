import {
  endOfDay,
  endOfMonth,
  endOfQuarter,
  endOfYear,
  format,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns'
import type { DashboardPeriod } from '@/utils/constants'

export interface ResolvedRange {
  from: string
  to: string
}

// Uses date-fns `format` (local time) rather than `toISOString` (UTC) — converting a
// local start/end-of-period Date via toISOString shifts the boundary back a day in any
// timezone ahead of UTC, silently pulling in (or dropping) a day's worth of records.
const iso = (d: Date) => format(d, 'yyyy-MM-dd')

export function resolveDashboardRange(period: DashboardPeriod, anchor: Date = new Date()): ResolvedRange {
  switch (period) {
    case 'today':
      return { from: iso(startOfDay(anchor)), to: iso(endOfDay(anchor)) }
    case '7d':
      return { from: iso(startOfDay(subDays(anchor, 6))), to: iso(endOfDay(anchor)) }
    case 'last-month': {
      const lastMonthAnchor = subMonths(anchor, 1)
      return { from: iso(startOfMonth(lastMonthAnchor)), to: iso(endOfMonth(lastMonthAnchor)) }
    }
    case 'this-quarter':
      return { from: iso(startOfQuarter(anchor)), to: iso(endOfQuarter(anchor)) }
    case 'this-year':
      return { from: iso(startOfYear(anchor)), to: iso(endOfYear(anchor)) }
    default:
      return { from: iso(startOfMonth(anchor)), to: iso(endOfMonth(anchor)) }
  }
}
