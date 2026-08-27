import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { BreakdownSlice } from '@/services/dashboardService'
import { colorForId } from '@/utils/constants'
import { ChartEmpty, ChartLoading, ChartTooltipCard } from './ChartStates'

export interface BarBreakdownChartProps {
  data: BreakdownSlice[]
  loading?: boolean
  formatCurrency: (value: number) => string
  height?: number
  layout?: 'horizontal' | 'vertical'
}

export function BarBreakdownChart({ data, loading, formatCurrency, height = 240, layout = 'vertical' }: BarBreakdownChartProps) {
  if (loading) return <ChartLoading height={height} />
  if (data.length === 0) return <ChartEmpty height={height} />

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout={layout} margin={{ top: 4, right: 16, bottom: 0, left: layout === 'vertical' ? 0 : 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={layout !== 'vertical'} vertical={layout === 'vertical'} />
          {layout === 'vertical' ? (
            <>
              <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCurrency(v)} />
              <YAxis type="category" dataKey="label" width={110} tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={{ stroke: 'var(--color-border)' }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--color-text-tertiary)' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCurrency(v)} />
            </>
          )}
          <Tooltip
            cursor={{ fill: 'var(--color-surface-alt)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const slice = payload[0]?.payload as BreakdownSlice
              return (
                <ChartTooltipCard>
                  <p className="font-medium text-text-primary">{slice.label}</p>
                  <p className="text-text-secondary">
                    {formatCurrency(slice.total)} · {slice.percent}%
                  </p>
                </ChartTooltipCard>
              )
            }}
          />
          <Bar dataKey="total" radius={layout === 'vertical' ? [0, 4, 4, 0] : [4, 4, 0, 0]}>
            {data.map((slice) => (
              <Cell key={slice.id} fill={colorForId(slice.id)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
