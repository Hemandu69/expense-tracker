import { AlertTriangle, Edit3, PlusCircle, Repeat } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { Switch } from '@/components/ui/Switch'
import { PageHeader } from '@/components/layout/PageHeader'
import { useCategories, usePaymentMethods } from '@/hooks/useSettingsData'
import { useRecurringWithSchedule, useToggleRecurringActive, type RecurringWithSchedule } from '@/hooks/useRecurring'
import { useFormatters } from '@/hooks/useFormatters'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { RECURRING_FREQUENCY_LABELS } from '@/utils/constants'

const STATUS_BADGE = { active: 'success', paused: 'neutral', ended: 'neutral' } as const
const STATUS_LABEL = { active: 'Active', paused: 'Paused', ended: 'Ended' } as const

export function RecurringPage() {
  const { data: recurring, isLoading, isError } = useRecurringWithSchedule()
  const { data: categories = [] } = useCategories()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const toggleActive = useToggleRecurringActive()
  const openOverlay = useOpenOverlay()
  const { formatCurrency, formatDate } = useFormatters()

  const columns: DataTableColumn<RecurringWithSchedule>[] = [
    {
      key: 'description',
      header: 'Recurring expense',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary-100 text-primary-700">
            <Repeat className="size-3.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-medium text-text-primary">{r.description}</p>
            <p className="text-xs text-text-tertiary">{categories.find((c) => c.id === r.categoryId)?.name ?? 'Uncategorized'}</p>
          </div>
        </div>
      ),
    },
    { key: 'frequency', header: 'Frequency', render: (r) => RECURRING_FREQUENCY_LABELS[r.frequency] },
    { key: 'payment', header: 'Payment', render: (r) => paymentMethods.find((p) => p.id === r.paymentMethodId)?.name ?? '—' },
    { key: 'nextRun', header: 'Next run', render: (r) => (r.nextRunDate ? formatDate(r.nextRunDate) : '—') },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="tabular-nums font-semibold">{formatCurrency(r.amount)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge variant={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge> },
    {
      key: 'toggle',
      header: 'Enabled',
      render: (r) => (
        <span onClick={(e) => e.stopPropagation()} className="inline-flex">
          <Switch
            aria-label={r.isActive ? `Deactivate ${r.description}` : `Activate ${r.description}`}
            checked={r.isActive}
            disabled={r.status === 'ended'}
            onChange={(e) => toggleActive.mutate({ id: r.id, isActive: e.target.checked })}
          />
        </span>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Recurring expenses"
        description="Bills and payments that repeat on a schedule, like rent or salaries."
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/recurring/new')}>
            New recurring expense
          </Button>
        }
      />

      <Card padding="none">
        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load recurring expenses" description="Something went wrong. Please try again." />
        ) : (
          <DataTable
            columns={columns}
            rows={recurring ?? []}
            getRowId={(r) => r.id}
            loading={isLoading}
            onRowClick={(r) => openOverlay(`/recurring/${r.id}`)}
            rowActions={(r) => (
              <DropdownMenu
                label={`Actions for ${r.description}`}
                items={[{ label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/recurring/${r.id}`) }]}
              />
            )}
            emptyState={
              <EmptyState
                icon={<Repeat className="size-5" />}
                title="No recurring expenses yet"
                description="Set up rent, salaries or subscriptions once and they'll be tracked automatically."
                action={<Button onClick={() => openOverlay('/recurring/new')}>New recurring expense</Button>}
              />
            }
          />
        )}
      </Card>
    </div>
  )
}
