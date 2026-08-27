import { endOfMonth, format, startOfMonth, subDays, subMonths } from 'date-fns'
import { cn } from '@/utils/cn'
import { Button } from './Button'
import { DatePicker } from './DatePicker'

export interface DateRangePickerProps {
  from: string | null
  to: string | null
  onChange: (range: { from: string | null; to: string | null }) => void
  className?: string
}

const iso = (d: Date) => format(d, 'yyyy-MM-dd')

function presets() {
  const today = new Date()
  return [
    { label: 'Last 7 days', from: iso(subDays(today, 6)), to: iso(today) },
    { label: 'Last 30 days', from: iso(subDays(today, 29)), to: iso(today) },
    { label: 'This month', from: iso(startOfMonth(today)), to: iso(endOfMonth(today)) },
    { label: 'Last month', from: iso(startOfMonth(subMonths(today, 1))), to: iso(endOfMonth(subMonths(today, 1))) },
  ]
}

export function DateRangePicker({ from, to, onChange, className }: DateRangePickerProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <DatePicker aria-label="From date" value={from ?? ''} onChange={(e) => onChange({ from: e.target.value || null, to })} />
        <span className="text-text-tertiary">–</span>
        <DatePicker aria-label="To date" value={to ?? ''} onChange={(e) => onChange({ from, to: e.target.value || null })} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {presets().map((p) => (
          <Button key={p.label} type="button" variant="secondary" size="sm" onClick={() => onChange({ from: p.from, to: p.to })}>
            {p.label}
          </Button>
        ))}
        {(from || to) && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ from: null, to: null })}>
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}
