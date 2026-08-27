import type { ReactNode } from 'react'
import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Card } from './Card'
import { Skeleton } from './Skeleton'

export interface StatCardProps {
  label: string
  value?: string
  icon?: ReactNode
  loading?: boolean
  error?: boolean
  delta?: { percent: number; goodDirection: 'up' | 'down' }
  valueClassName?: string
  className?: string
}

export function StatCard({ label, value, icon, loading, error, delta, valueClassName, className }: StatCardProps) {
  return (
    <Card padding="md" className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-text-secondary">{label}</p>
        {icon && <div className="text-text-tertiary">{icon}</div>}
      </div>
      {loading ? (
        <Skeleton className="h-8 w-28" />
      ) : error ? (
        <p className="text-sm text-error-700">Couldn&apos;t load</p>
      ) : (
        <p className={cn('tabular-nums text-h1 text-text-primary', valueClassName)}>{value}</p>
      )}
      {!loading && !error && delta && (
        <DeltaIndicator percent={delta.percent} goodDirection={delta.goodDirection} />
      )}
    </Card>
  )
}

function DeltaIndicator({ percent, goodDirection }: { percent: number; goodDirection: 'up' | 'down' }) {
  const direction = percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat'
  const isGood = direction === 'flat' ? true : direction === goodDirection
  const Icon = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : Minus
  return (
    <p className={cn('flex items-center gap-1 text-xs font-medium', isGood ? 'text-success-700' : 'text-error-700')}>
      <Icon className="size-3.5" aria-hidden="true" />
      {Math.abs(percent)}% vs last period
    </p>
  )
}
