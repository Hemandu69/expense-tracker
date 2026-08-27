import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartEmpty, ChartLoading, ChartTooltipCard } from './ChartStates'

export interface ComparisonDatum {
  label: string
  current: number
  previous: number
}

export interface ComparisonBarChartProps {
  data: ComparisonDatum[]
  currentLabel: string
  previousLabel: string
  loading?: boolean
  formatCurrency: (value: number) => string
  height?: number
}

export function ComparisonBarChart({ data, currentLabel, previousLabel, loading, formatCurrency, height = 260 }: ComparisonBarChartProps) {
  if (loading) return <ChartLoading height={height} />
  if (data.every((d) => d.current === 0 && d.previous === 0)) return <ChartEmpty height={height} />

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCurrency(v)} width={64} />
          <Tooltip
            cursor={{ fill: 'var(--color-surface-alt)' }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <ChartTooltipCard>
                  <p className="mb-1 font-medium text-text-primary">{label}</p>
                  {payload.map((p) => (
                    <p key={p.dataKey as string} className="flex items-center justify-between gap-4 text-text-secondary">
                      <span>{p.dataKey === 'current' ? currentLabel : previousLabel}</span>
                      <span className="tabular-nums font-medium text-text-primary">{formatCurrency(Number(p.value))}</span>
                    </p>
                  ))}
                </ChartTooltipCard>
              )
            }}
          />
          <Legend
            formatter={(value) => (value === 'current' ? currentLabel : previousLabel)}
            wrapperStyle={{ fontSize: 12, color: 'var(--color-text-secondary)' }}
          />
          <Bar dataKey="previous" fill="var(--color-border-strong)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="current" fill="var(--color-primary-600)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
