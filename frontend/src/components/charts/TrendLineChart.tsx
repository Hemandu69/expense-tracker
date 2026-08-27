import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Table2 } from 'lucide-react'
import { IconButton } from '@/components/ui/IconButton'
import type { TrendPoint } from '@/services/dashboardService'
import { cn } from '@/utils/cn'
import { ChartEmpty, ChartLoading, ChartTooltipCard } from './ChartStates'

export interface TrendLineChartProps {
  data: TrendPoint[]
  loading?: boolean
  formatCurrency: (value: number) => string
  height?: number
}

const SERIES = [
  { key: 'revenue', label: 'Revenue', color: 'var(--color-primary-600)' },
  { key: 'expenses', label: 'Expenses', color: 'var(--color-amber-600)' },
  { key: 'profit', label: 'Profit', color: 'var(--color-success-600)' },
] as const

export function TrendLineChart({ data, loading, formatCurrency, height = 300 }: TrendLineChartProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart')

  if (loading) return <ChartLoading height={height} />
  const hasData = data.some((d) => d.revenue !== 0 || d.expenses !== 0)
  if (!hasData) return <ChartEmpty height={height} />

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-text-secondary">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
        <IconButton
          aria-label={view === 'chart' ? 'View as table' : 'View as chart'}
          aria-pressed={view === 'table'}
          size="sm"
          onClick={() => setView((v) => (v === 'chart' ? 'table' : 'chart'))}
        >
          <Table2 className="size-4" />
        </IconButton>
      </div>

      {view === 'chart' ? (
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
              <YAxis
                width={64}
                tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatCurrency(v)}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <ChartTooltipCard>
                      <p className="mb-1 font-medium text-text-primary">{label}</p>
                      {payload.map((p) => (
                        <p key={p.dataKey as string} className="flex items-center justify-between gap-4 text-text-secondary">
                          <span>{SERIES.find((s) => s.key === p.dataKey)?.label}</span>
                          <span className="tabular-nums font-medium text-text-primary">{formatCurrency(Number(p.value))}</span>
                        </p>
                      ))}
                    </ChartTooltipCard>
                  )
                }}
              />
              {SERIES.map((s) => (
                <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="max-h-[300px] overflow-y-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-caption uppercase text-text-tertiary">
                <th className="px-2 py-2">Date</th>
                <th className="px-2 py-2 text-right">Revenue</th>
                <th className="px-2 py-2 text-right">Expenses</th>
                <th className="px-2 py-2 text-right">Profit</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date} className="border-b border-border last:border-0">
                  <td className="px-2 py-2 text-text-primary">{d.label}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-text-primary">{formatCurrency(d.revenue)}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-text-primary">{formatCurrency(d.expenses)}</td>
                  <td className={cn('px-2 py-2 text-right tabular-nums font-medium', d.profit >= 0 ? 'text-success-700' : 'text-error-700')}>
                    {formatCurrency(d.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
