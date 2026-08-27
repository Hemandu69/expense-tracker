import { AlertTriangle, FileBarChart } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Select'
import { SkeletonTableRows } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useReport } from '@/hooks/useReports'
import { useFormatters } from '@/hooks/useFormatters'
import { resolveDashboardRange } from '@/services/dateRanges'
import { REPORT_TYPE_OPTIONS, type ReportColumn, type ReportType } from '@/services/reportsService'

const PLACEHOLDER_COLUMNS: ReportColumn[] = [
  { key: 'a', label: '', align: 'left' },
  { key: 'b', label: '', align: 'right' },
]

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const reportType = (searchParams.get('report') as ReportType | null) ?? 'category'
  const dateFrom = searchParams.get('from')
  const dateTo = searchParams.get('to')
  const { formatCurrency } = useFormatters()

  const range = dateFrom && dateTo ? { from: dateFrom, to: dateTo } : resolveDashboardRange('this-month')
  const { data: report, isLoading, isError } = useReport(reportType, range)

  const columns = report?.columns ?? PLACEHOLDER_COLUMNS
  const rows = report?.rows ?? []

  function updateParams(patch: Record<string, string | null>) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )
  }

  return (
    <div>
      <PageHeader title="Reports" description="Structured reports you can review by date range and export." />

      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <Select
            aria-label="Report type"
            className="sm:w-64"
            options={REPORT_TYPE_OPTIONS}
            value={reportType}
            onChange={(e) => updateParams({ report: e.target.value })}
          />
          <DateRangePicker from={dateFrom} to={dateTo} onChange={({ from, to }) => updateParams({ from, to })} />
        </div>

        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load this report" description="Something went wrong. Please try again." />
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    {columns.map((col) => (
                      <th key={col.key} className={`px-4 py-3 text-caption uppercase text-text-tertiary ${col.align === 'right' ? 'text-right' : ''}`}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <SkeletonTableRows rows={6} columns={columns.length} />
                  ) : rows.length > 0 && report ? (
                    rows.map((row, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        {report.columns.map((col) => (
                          <td key={col.key} className={`px-4 py-3 text-text-primary ${col.align === 'right' ? 'text-right tabular-nums' : ''}`}>
                            {typeof row[col.key] === 'number' && col.key !== 'threshold' ? formatCurrency(row[col.key] as number) : row[col.key]}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={columns.length}>
                        <EmptyState icon={<FileBarChart className="size-5" />} title="No data for this range" description="Try a wider date range." />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {report && rows.length > 0 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
                <span className="font-medium text-text-secondary">{report.summaryLabel}</span>
                <span className="tabular-nums text-h4 text-text-primary">{formatCurrency(report.summaryValue)}</span>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
