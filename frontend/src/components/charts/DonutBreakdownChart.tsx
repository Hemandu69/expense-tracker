import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { BreakdownSlice } from '@/services/dashboardService'
import { colorForId } from '@/utils/constants'
import { ChartEmpty, ChartLoading, ChartTooltipCard } from './ChartStates'

export interface DonutBreakdownChartProps {
  data: BreakdownSlice[]
  loading?: boolean
  formatCurrency: (value: number) => string
  height?: number
}

export function DonutBreakdownChart({ data, loading, formatCurrency, height = 240 }: DonutBreakdownChartProps) {
  if (loading) return <ChartLoading height={height} />
  if (data.length === 0) return <ChartEmpty height={height} />

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div style={{ height, width: height }} className="mx-auto shrink-0 sm:mx-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="label" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="var(--color-surface)" strokeWidth={2}>
              {data.map((slice) => (
                <Cell key={slice.id} fill={colorForId(slice.id)} />
              ))}
            </Pie>
            <Tooltip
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
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex-1 space-y-2 text-sm">
        {data.slice(0, 6).map((slice) => (
          <li key={slice.id} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-text-secondary">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorForId(slice.id) }} />
              <span className="truncate">{slice.label}</span>
            </span>
            <span className="shrink-0 tabular-nums font-medium text-text-primary">
              {formatCurrency(slice.total)} <span className="text-text-tertiary">({slice.percent}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
