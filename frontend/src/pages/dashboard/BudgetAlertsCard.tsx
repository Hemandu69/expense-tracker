import { ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SkeletonText } from '@/components/ui/Skeleton'
import { useFormatters } from '@/hooks/useFormatters'
import { useCategories } from '@/hooks/useSettingsData'
import { BUDGET_HEALTH_BADGE_VARIANT as HEALTH_BADGE, BUDGET_HEALTH_BAR_CLASS as HEALTH_BAR, BUDGET_HEALTH_LABEL as HEALTH_LABEL } from '@/components/budgets/budgetHealth'
import type { BudgetWithUsage } from '@/types'

export function BudgetAlertsCard({ budgets, loading }: { budgets: BudgetWithUsage[]; loading: boolean }) {
  const navigate = useNavigate()
  const { formatCurrency } = useFormatters()
  const { data: categories = [] } = useCategories()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget alerts</CardTitle>
        <button type="button" onClick={() => navigate('/budgets')} className="text-sm font-medium text-primary-600 hover:underline">
          View all
        </button>
      </CardHeader>
      {loading ? (
        <SkeletonText lines={4} />
      ) : budgets.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="size-5" />} title="All budgets are healthy" description="No category is approaching or over its limit." />
      ) : (
        <ul className="space-y-4">
          {budgets.map((b) => {
            const category = categories.find((c) => c.id === b.categoryId)?.name ?? 'Uncategorized'
            return (
              <li key={b.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-text-primary">{category}</p>
                  <Badge variant={HEALTH_BADGE[b.health]}>{HEALTH_LABEL[b.health]}</Badge>
                </div>
                <ProgressBar value={b.spent} max={b.limit} colorClassName={HEALTH_BAR[b.health]} thresholdMarker={(b.alertThreshold / 100) * b.limit} />
                <p className="mt-1 text-xs text-text-tertiary">
                  {formatCurrency(b.spent)} of {formatCurrency(b.limit)} ({b.percentUsed}%)
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}