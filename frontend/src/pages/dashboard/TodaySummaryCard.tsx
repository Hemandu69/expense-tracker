import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDashboardSummary } from '@/hooks/useDashboard'
import { useFormatters } from '@/hooks/useFormatters'
import { cn } from '@/utils/cn'
import { todayIso } from '@/utils/format'
import type { DashboardPeriod } from '@/utils/constants'

const SUMMARY_PERIOD_OPTIONS: { value: DashboardPeriod; label: string; heading: string }[] = [
  { value: 'today', label: 'Today', heading: 'Today' },
  { value: '7d', label: 'Week', heading: 'Last 7 days' },
  { value: 'this-month', label: 'Month', heading: 'This month' },
  { value: 'this-year', label: 'Year', heading: 'This year' },
]

/**
 * The primary, always-on-top answer for a small-store owner: what came in,
 * what went out, and what's left. Reuses the same `/dashboard/summary`
 * endpoint as the rest of the dashboard (just re-scoped to whichever period
 * is selected), so there is exactly one place that computes revenue,
 * expenses and profit/loss: the backend.
 */
export function TodaySummaryCard() {
  const [period, setPeriod] = useState<DashboardPeriod>('today')
  const selected = SUMMARY_PERIOD_OPTIONS.find((o) => o.value === period) ?? SUMMARY_PERIOD_OPTIONS[0]
  const { data, isLoading, isError } = useDashboardSummary(period)
  const { formatCurrency, formatDate } = useFormatters()

  const received = data?.totalRevenue ?? 0
  const spent = data?.totalExpenses ?? 0
  const left = data?.profitLoss ?? received - spent
  const isShortfall = left < 0

  return (
    <Card padding="lg" className="mb-4">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-h2 text-text-primary">{selected.heading}</h2>
          {period === 'today' && <p className="text-sm text-text-secondary">{formatDate(todayIso())}</p>}
        </div>
        <div className="flex shrink-0 gap-1 rounded-md border border-border bg-bg p-1">
          {SUMMARY_PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={option.value === period}
              onClick={() => setPeriod(option.value)}
              className={cn(
                'rounded px-2.5 py-1 text-sm font-medium transition-colors',
                option.value === period ? 'bg-primary-600 text-white' : 'text-text-secondary hover:text-text-primary',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <p className="text-sm text-error-700">Couldn&apos;t load these totals. Please try again.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4">
          <TodayFigure label="Money Received" value={received} loading={isLoading} formatCurrency={formatCurrency} />
          <TodayFigure label="Money Spent" value={spent} loading={isLoading} formatCurrency={formatCurrency} />
          <TodayFigure
            label="Money Left"
            value={left}
            loading={isLoading}
            formatCurrency={formatCurrency}
            tone={isShortfall ? 'negative' : 'positive'}
            supportingLabel={isShortfall ? 'Spent more than received' : undefined}
          />
        </div>
      )}
    </Card>
  )
}

interface TodayFigureProps {
  label: string
  value: number
  loading: boolean
  formatCurrency: (value: number) => string
  tone?: 'positive' | 'negative'
  supportingLabel?: string
}

function TodayFigure({ label, value, loading, formatCurrency, tone, supportingLabel }: TodayFigureProps) {
  return (
    <div className="flex flex-col gap-1.5 border-t border-border pt-4 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0">
      <p className="text-base font-medium text-text-secondary">{label}</p>
      {loading ? (
        <Skeleton className="h-11 w-40" />
      ) : (
        <p
          className={cn(
            'tabular-nums text-display',
            tone === 'negative' ? 'text-error-700' : tone === 'positive' ? 'text-success-700' : 'text-text-primary',
          )}
        >
          {formatCurrency(value)}
        </p>
      )}
      {!loading && supportingLabel && <p className="text-sm font-medium text-error-700">{supportingLabel}</p>}
    </div>
  )
}
