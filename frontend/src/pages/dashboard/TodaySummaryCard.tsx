import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDashboardSummary } from '@/hooks/useDashboard'
import { useFormatters } from '@/hooks/useFormatters'
import { cn } from '@/utils/cn'
import { todayIso } from '@/utils/format'

/**
 * The primary, always-on-top answer for a small-store owner: what came in,
 * what went out, and what's left — for today specifically. Reuses the same
 * `/dashboard/summary` endpoint as the rest of the dashboard (just scoped to
 * period="today"), so there is exactly one place that computes revenue,
 * expenses and profit/loss: the backend.
 */
export function TodaySummaryCard() {
  const { data, isLoading, isError } = useDashboardSummary('today')
  const { formatCurrency, formatDate } = useFormatters()

  const received = data?.totalRevenue ?? 0
  const spent = data?.totalExpenses ?? 0
  const left = data?.profitLoss ?? received - spent
  const isShortfall = left < 0

  return (
    <Card padding="lg" className="mb-4">
      <div className="mb-6">
        <h2 className="text-h2 text-text-primary">Today</h2>
        <p className="text-sm text-text-secondary">{formatDate(todayIso())}</p>
      </div>

      {isError ? (
        <p className="text-sm text-error-700">Couldn&apos;t load today&apos;s totals. Please try again.</p>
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
