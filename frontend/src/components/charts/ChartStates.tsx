import type { ReactNode } from 'react'
import { BarChart3 } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'

export function ChartLoading({ height = 260 }: { height?: number }) {
  return <Skeleton style={{ height }} className="w-full" />
}

export function ChartEmpty({ height = 260, message = 'No data for this period yet.' }: { height?: number; message?: string }) {
  return (
    <div style={{ height }} className="flex items-center justify-center">
      <EmptyState icon={<BarChart3 className="size-5" />} title="Nothing to show" description={message} />
    </div>
  )
}

export function ChartTooltipCard({ children }: { children: ReactNode }) {
  return <div className="rounded-sm border border-border bg-surface px-3 py-2 text-xs shadow-md">{children}</div>
}
