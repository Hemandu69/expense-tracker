import { cn } from '@/utils/cn'

export interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  thresholdMarker?: number
  colorClassName?: string
  trackClassName?: string
  className?: string
}

export function ProgressBar({
  value,
  max = 100,
  label,
  thresholdMarker,
  colorClassName = 'bg-primary-600',
  trackClassName = 'bg-surface-alt',
  className,
}: ProgressBarProps) {
  const percent = Math.min(Math.max((value / max) * 100, 0), 100)
  const markerPercent = thresholdMarker !== undefined ? Math.min(Math.max((thresholdMarker / max) * 100, 0), 100) : undefined

  return (
    <div className={cn('relative', className)}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className={cn('h-2 w-full overflow-hidden rounded-full', trackClassName)}
      >
        <div className={cn('h-full rounded-full transition-[width]', colorClassName)} style={{ width: `${percent}%` }} />
      </div>
      {markerPercent !== undefined && (
        <div
          className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 bg-text-tertiary"
          style={{ left: `${markerPercent}%` }}
          title={`Alert threshold: ${thresholdMarker}${max === 100 ? '%' : ''}`}
        />
      )}
    </div>
  )
}
