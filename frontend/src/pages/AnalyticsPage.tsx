import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { ComparisonBarChart } from '@/components/charts/ComparisonBarChart'
import { TrendLineChart } from '@/components/charts/TrendLineChart'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonText } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAnalyticsTrend, useCategoryMovers, useMonthOverMonth } from '@/hooks/useAnalytics'
import { useFormatters } from '@/hooks/useFormatters'
import { cn } from '@/utils/cn'

export function AnalyticsPage() {
  const { data: mom, isLoading: momLoading } = useMonthOverMonth()
  const { data: movers, isLoading: moversLoading } = useCategoryMovers()
  const { data: trend, isLoading: trendLoading } = useAnalyticsTrend(6)
  const { formatCurrency } = useFormatters()

  return (
    <div>
      <PageHeader title="Analytics" description="Trends and comparisons, explained in plain terms." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Expenses: this month vs last</CardTitle>
          </CardHeader>
          <ComparisonBarChart
            data={mom ? [{ label: 'Expenses', current: mom.expenses.current, previous: mom.expenses.previous }] : []}
            currentLabel="This month"
            previousLabel="Last month"
            loading={momLoading}
            formatCurrency={formatCurrency}
            height={200}
          />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Revenue: this month vs last</CardTitle>
          </CardHeader>
          <ComparisonBarChart
            data={mom ? [{ label: 'Revenue', current: mom.revenue.current, previous: mom.revenue.previous }] : []}
            currentLabel="This month"
            previousLabel="Last month"
            loading={momLoading}
            formatCurrency={formatCurrency}
            height={200}
          />
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>6-month trend</CardTitle>
        </CardHeader>
        <TrendLineChart
          data={(trend ?? []).map((t) => ({ date: t.month, label: t.month, revenue: t.revenue, expenses: t.expenses, profit: t.profit }))}
          loading={trendLoading}
          formatCurrency={formatCurrency}
        />
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Top movers this month</CardTitle>
        </CardHeader>
        {moversLoading ? (
          <SkeletonText lines={5} />
        ) : !movers || movers.length === 0 ? (
          <EmptyState icon={<Minus className="size-5" />} title="Not enough data yet" description="Movers appear once you have spending in at least two months." />
        ) : (
          <ul className="divide-y divide-border">
            {movers.map((m) => (
              <li key={m.categoryId} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex size-8 items-center justify-center rounded-full',
                      m.direction === 'up' ? 'bg-error-100 text-error-700' : m.direction === 'down' ? 'bg-success-100 text-success-700' : 'bg-surface-alt text-text-tertiary',
                    )}
                  >
                    {m.direction === 'up' ? <TrendingUp className="size-4" /> : m.direction === 'down' ? <TrendingDown className="size-4" /> : <Minus className="size-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-text-primary">{m.categoryName}</p>
                    <p className="text-xs text-text-tertiary">
                      {formatCurrency(m.previous)} → {formatCurrency(m.current)}
                    </p>
                  </div>
                </div>
                <span className={cn('text-sm font-semibold', m.direction === 'up' ? 'text-error-700' : m.direction === 'down' ? 'text-success-700' : 'text-text-tertiary')}>
                  {m.changePercent === null ? 'New' : `${m.changePercent > 0 ? '+' : ''}${m.changePercent}%`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
