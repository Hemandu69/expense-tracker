import { CircleDollarSign, PlusCircle, Receipt, TrendingDown, TrendingUp, Wallet2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BarBreakdownChart } from '@/components/charts/BarBreakdownChart'
import { DonutBreakdownChart } from '@/components/charts/DonutBreakdownChart'
import { TrendLineChart } from '@/components/charts/TrendLineChart'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDashboardSummary } from '@/hooks/useDashboard'
import { useFormatters } from '@/hooks/useFormatters'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { BudgetAlertsCard } from './dashboard/BudgetAlertsCard'
import { RecentTransactionsCard } from './dashboard/RecentTransactionsCard'
import { DASHBOARD_PERIOD_OPTIONS, type DashboardPeriod } from '@/utils/constants'
import { useUrlState } from '@/hooks/useUrlState'
import { useSettingsStore } from '@/store/settingsStore'

export function DashboardPage() {
  const defaultPeriod = useSettingsStore((s) => s.defaultDashboardPeriod) as DashboardPeriod
  const [period, setPeriod] = useUrlState<DashboardPeriod>('period', defaultPeriod)
  const { data, isLoading, isError } = useDashboardSummary(period)
  const { formatCurrency } = useFormatters()
  const openOverlay = useOpenOverlay()
  const navigate = useNavigate()

  const profitLoss = data?.profitLoss ?? 0

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="How your store is doing financially, at a glance."
        actions={
          <>
            <Select
              aria-label="Period"
              className="w-44"
              options={DASHBOARD_PERIOD_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              value={period}
              onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}
            />
            <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/expenses/new')}>
              Add expense
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(data?.totalRevenue ?? 0)} icon={<TrendingUp className="size-4" />} loading={isLoading} error={isError} />
        <StatCard label="Expenses" value={formatCurrency(data?.totalExpenses ?? 0)} icon={<TrendingDown className="size-4" />} loading={isLoading} error={isError} />
        <StatCard
          label="Profit / Loss"
          value={formatCurrency(profitLoss)}
          icon={<CircleDollarSign className="size-4" />}
          loading={isLoading}
          error={isError}
          valueClassName={profitLoss >= 0 ? 'text-success-700' : 'text-error-700'}
        />
        <StatCard label="Expense count" value={String(data?.expenseCount ?? 0)} icon={<Receipt className="size-4" />} loading={isLoading} error={isError} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's expenses" value={formatCurrency(data?.todayExpenses ?? 0)} loading={isLoading} error={isError} />
        <StatCard label="This month's expenses" value={formatCurrency(data?.monthExpenses ?? 0)} loading={isLoading} error={isError} />
        <StatCard
          label="Highest expense"
          value={data?.highestExpense ? formatCurrency(data.highestExpense.amount) : formatCurrency(0)}
          icon={<Wallet2 className="size-4" />}
          loading={isLoading}
          error={isError}
        />
        <StatCard
          label="Budgets needing attention"
          value={String(data?.budgetAlerts.length ?? 0)}
          loading={isLoading}
          error={isError}
          valueClassName={(data?.budgetAlerts.length ?? 0) > 0 ? 'text-amber-600' : undefined}
        />
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Revenue vs expenses</CardTitle>
        </CardHeader>
        <TrendLineChart data={data?.trend ?? []} loading={isLoading} formatCurrency={formatCurrency} />
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending by category</CardTitle>
          </CardHeader>
          <DonutBreakdownChart data={data?.categoryBreakdown ?? []} loading={isLoading} formatCurrency={formatCurrency} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Spending by payment method</CardTitle>
          </CardHeader>
          <BarBreakdownChart data={data?.paymentMethodBreakdown ?? []} loading={isLoading} formatCurrency={formatCurrency} />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RecentTransactionsCard transactions={data?.recentTransactions ?? []} loading={isLoading} />
        <BudgetAlertsCard budgets={data?.budgetAlerts ?? []} loading={isLoading} />
        <Card>
          <CardHeader>
            <CardTitle>Supplier spending</CardTitle>
            <button type="button" onClick={() => navigate('/suppliers')} className="text-sm font-medium text-primary-600 hover:underline">
              View all
            </button>
          </CardHeader>
          <BarBreakdownChart data={data?.supplierBreakdown ?? []} loading={isLoading} formatCurrency={formatCurrency} height={220} />
        </Card>
      </div>
    </div>
  )
}
