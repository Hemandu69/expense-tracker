import { PlusCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDashboardSummary } from '@/hooks/useDashboard'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { BudgetAlertsCard } from './dashboard/BudgetAlertsCard'
import { RecentTransactionsCard } from './dashboard/RecentTransactionsCard'
import { TodaySummaryCard } from './dashboard/TodaySummaryCard'
import type { DashboardPeriod } from '@/utils/constants'
import { useSettingsStore } from '@/store/settingsStore'

export function DashboardPage() {
  const defaultPeriod = useSettingsStore((s) => s.defaultDashboardPeriod) as DashboardPeriod
  const { data, isLoading } = useDashboardSummary(defaultPeriod)
  const openOverlay = useOpenOverlay()

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="How your store is doing financially, at a glance."
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/expenses/new')}>
            Add expense
          </Button>
        }
      />

      <TodaySummaryCard />

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RecentTransactionsCard transactions={data?.recentTransactions ?? []} loading={isLoading} />
        <BudgetAlertsCard budgets={data?.budgetAlerts ?? []} loading={isLoading} />
      </div>
    </div>
  )
}
