import { Edit3, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useFormatters } from '@/hooks/useFormatters'
import type { BudgetWithUsage, Category } from '@/types'
import { BUDGET_PERIOD_LABELS } from '@/utils/constants'
import { BUDGET_HEALTH_BADGE_VARIANT, BUDGET_HEALTH_BAR_CLASS, BUDGET_HEALTH_LABEL } from './budgetHealth'

export function BudgetCard({
  budget,
  category,
  onEdit,
  onDelete,
}: {
  budget: BudgetWithUsage
  category?: Category
  onEdit: () => void
  onDelete: () => void
}) {
  const { formatCurrency } = useFormatters()

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-h4 text-text-primary">{category?.name ?? 'Uncategorized'}</p>
          <p className="text-xs text-text-tertiary">{BUDGET_PERIOD_LABELS[budget.period]} budget</p>
        </div>
        <DropdownMenu
          label={`Actions for ${category?.name ?? 'budget'}`}
          items={[
            { label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: onEdit },
            { label: 'Delete', icon: <Trash2 className="size-4" />, destructive: true, onSelect: onDelete },
          ]}
        />
      </div>

      <Badge variant={BUDGET_HEALTH_BADGE_VARIANT[budget.health]} className="w-fit">
        {BUDGET_HEALTH_LABEL[budget.health]}
      </Badge>

      <ProgressBar
        value={budget.spent}
        max={budget.limit}
        colorClassName={BUDGET_HEALTH_BAR_CLASS[budget.health]}
        thresholdMarker={(budget.alertThreshold / 100) * budget.limit}
      />

      <div className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-xs text-text-tertiary">Spent</p>
          <p className="tabular-nums font-semibold text-text-primary">{formatCurrency(budget.spent)}</p>
        </div>
        <div>
          <p className="text-xs text-text-tertiary">Limit</p>
          <p className="tabular-nums font-semibold text-text-primary">{formatCurrency(budget.limit)}</p>
        </div>
        <div>
          <p className="text-xs text-text-tertiary">Remaining</p>
          <p className="tabular-nums font-semibold text-text-primary">{formatCurrency(budget.remaining)}</p>
        </div>
      </div>
      <p className="text-xs text-text-tertiary">Alerts at {budget.alertThreshold}% of limit</p>
    </Card>
  )
}
