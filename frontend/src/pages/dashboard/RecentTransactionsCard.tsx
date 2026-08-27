import { ArrowDownLeft, ArrowUpRight, Receipt } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonText } from '@/components/ui/Skeleton'
import type { RecentTransaction } from '@/services/dashboardService'
import { useFormatters } from '@/hooks/useFormatters'
import { cn } from '@/utils/cn'

export function RecentTransactionsCard({ transactions, loading }: { transactions: RecentTransaction[]; loading: boolean }) {
  const navigate = useNavigate()
  const { formatCurrency, formatDateFriendly } = useFormatters()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        <button type="button" onClick={() => navigate('/expenses')} className="text-sm font-medium text-primary-600 hover:underline">
          View all
        </button>
      </CardHeader>
      {loading ? (
        <SkeletonText lines={5} />
      ) : transactions.length === 0 ? (
        <EmptyState icon={<Receipt className="size-5" />} title="No transactions yet" description="Recorded expenses and revenue will show up here." />
      ) : (
        <ul className="divide-y divide-border">
          {transactions.map((t) => (
            <li key={`${t.kind}-${t.id}`} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full',
                  t.kind === 'revenue' ? 'bg-success-100 text-success-700' : 'bg-amber-100 text-amber-700',
                )}
              >
                {t.kind === 'revenue' ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text-primary">{t.label}</p>
                <p className="text-xs text-text-tertiary">{formatDateFriendly(t.date)}</p>
              </div>
              <span className={cn('tabular-nums text-sm font-semibold', t.kind === 'revenue' ? 'text-success-700' : 'text-text-primary')}>
                {t.kind === 'revenue' ? '+' : '−'}
                {formatCurrency(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
