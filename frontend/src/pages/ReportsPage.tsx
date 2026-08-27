import { useState } from 'react'
import {
  AlertTriangle,
  FileBarChart,
  FileSpreadsheet,
  FileText,
  Minus,
  Table,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Select'
import { SkeletonTableRows, SkeletonText } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { PageHeader } from '@/components/layout/PageHeader'
import { ComparisonBarChart } from '@/components/charts/ComparisonBarChart'
import { TrendLineChart } from '@/components/charts/TrendLineChart'
import { useAnalyticsTrend, useCategoryMovers, useMonthOverMonth } from '@/hooks/useAnalytics'
import { useReport } from '@/hooks/useReports'
import { useFormatters } from '@/hooks/useFormatters'
import { useUiStore } from '@/store/uiStore'
import { exportService, type ExportFormat, type ExportScope, EXPORT_SCOPE_OPTIONS } from '@/services/exportService'
import { resolveDashboardRange } from '@/services/dateRanges'
import { REPORT_TYPE_OPTIONS, type ReportColumn, type ReportType } from '@/services/reportsService'
import { getErrorMessage } from '@/utils/errors'
import { cn } from '@/utils/cn'

const PLACEHOLDER_COLUMNS: ReportColumn[] = [
  { key: 'a', label: '', align: 'left' },
  { key: 'b', label: '', align: 'right' },
]

type ReportsViewTab = 'tables' | 'analytics' | 'export'

const VIEW_TABS = [
  { value: 'tables', label: 'Statements' },
  { value: 'analytics', label: 'Trends & Analytics' },
  { value: 'export', label: 'Export' },
]

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const reportType = (searchParams.get('report') as ReportType | null) ?? 'category'
  const activeTab = (searchParams.get('tab') as ReportsViewTab | null) ?? 'tables'
  const dateFrom = searchParams.get('from')
  const dateTo = searchParams.get('to')

  const [exportScope, setExportScope] = useState<ExportScope>('all')
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null)
  const { formatCurrency } = useFormatters()
  const pushToast = useUiStore((s) => s.pushToast)

  const range = dateFrom && dateTo ? { from: dateFrom, to: dateTo } : resolveDashboardRange('this-month')

  // Conditionally enable queries based on active tab to optimize loading
  const isStatementsActive = activeTab === 'tables'
  const isAnalyticsActive = activeTab === 'analytics'

  const { data: report, isLoading: isReportLoading, isError } = useReport(reportType, range, { enabled: isStatementsActive })
  const { data: mom, isLoading: momLoading } = useMonthOverMonth({ enabled: isAnalyticsActive })
  const { data: movers, isLoading: moversLoading } = useCategoryMovers({ enabled: isAnalyticsActive })
  const { data: trend, isLoading: trendLoading } = useAnalyticsTrend(6, { enabled: isAnalyticsActive })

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

  async function handleExport(format: ExportFormat, scope: ExportScope = exportScope) {
    try {
      setExportingFormat(format)
      await exportService.exportReport({
        scope,
        format,
        dateFrom: dateFrom ?? undefined,
        dateTo: dateTo ?? undefined,
      })
      pushToast({
        variant: 'success',
        title: 'Export Downloaded',
        description: `Your ${format.toUpperCase()} report has been generated and downloaded.`,
      })
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Export Failed',
        description: getErrorMessage(err),
      })
    } finally {
      setExportingFormat(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Authoritative financial statements, interactive trends, and server-side exports."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Table className="size-3.5" />}
              loading={exportingFormat === 'csv'}
              onClick={() => handleExport('csv', 'all')}
            >
              CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="size-3.5" />}
              loading={exportingFormat === 'excel'}
              onClick={() => handleExport('excel', 'all')}
            >
              Excel (.xlsx)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileText className="size-3.5" />}
              loading={exportingFormat === 'pdf'}
              onClick={() => handleExport('pdf', 'all')}
            >
              PDF Statement
            </Button>
          </div>
        }
      />

      <div className="mb-4">
        <Tabs items={VIEW_TABS} value={activeTab} onChange={(v) => updateParams({ tab: v })} />
      </div>

      {activeTab === 'tables' && (
        <Card padding="none">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-text-secondary">Statement:</span>
              <Select
                aria-label="Report type"
                className="w-56"
                options={REPORT_TYPE_OPTIONS}
                value={reportType}
                onChange={(e) => updateParams({ report: e.target.value })}
              />
            </div>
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
                    {isReportLoading ? (
                      <SkeletonTableRows rows={6} columns={columns.length} />
                    ) : rows.length > 0 && report ? (
                      rows.map((row, i) => (
                        <tr key={i} className="border-b border-border last:border-0 hover:bg-surface-alt/50">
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
                          <EmptyState icon={<FileBarChart className="size-5" />} title="No data for this range" description="Try selecting a wider date range." />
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
      )}

      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Expenses: this month vs last</CardTitle>
              </CardHeader>
              <ComparisonBarChart
                data={mom ? [{ label: 'Expenses', current: mom.expenses.current, previous: mom.expenses.previous }] : []}
                currentLabel="This month"
                previousLabel="Last month"
                loading={momLoading}
                formatCurrency={formatCurrency}
                height={200}
              />
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Revenue: this month vs last</CardTitle>
              </CardHeader>
              <ComparisonBarChart
                data={mom ? [{ label: 'Revenue', current: mom.revenue.current, previous: mom.revenue.previous }] : []}
                currentLabel="This month"
                previousLabel="Last month"
                loading={momLoading}
                formatCurrency={formatCurrency}
                height={200}
              />
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>6-month trend</CardTitle>
            </CardHeader>
            <TrendLineChart
              data={(trend ?? []).map((t) => ({ date: t.month, label: t.month, revenue: t.revenue, expenses: t.expenses, profit: t.profit }))}
              loading={trendLoading}
              formatCurrency={formatCurrency}
            />
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top category spending movers</CardTitle>
            </CardHeader>
            {moversLoading ? (
              <SkeletonText lines={5} />
            ) : !movers || movers.length === 0 ? (
              <EmptyState icon={<Minus className="size-5" />} title="Not enough data yet" description="Movers appear once you have spending in multiple periods." />
            ) : (
              <ul className="divide-y divide-border">
                {movers.map((m) => (
                  <li key={m.categoryId} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex size-8 items-center justify-center rounded-full',
                          m.direction === 'up' ? 'bg-error-100 text-error-700' : m.direction === 'down' ? 'bg-success-100 text-success-700' : 'bg-surface-alt text-text-tertiary',
                        )}
                      >
                        {m.direction === 'up' ? <TrendingUp className="size-4" /> : m.direction === 'down' ? <TrendingDown className="size-4" /> : <Minus className="size-4" />}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-text-primary">{m.categoryName}</p>
                        <p className="text-xs text-text-tertiary">
                          {formatCurrency(m.previous)} → {formatCurrency(m.current)}
                        </p>
                      </div>
                    </div>
                    <span className={cn('text-sm font-semibold', m.direction === 'up' ? 'text-error-700' : m.direction === 'down' ? 'text-success-700' : 'text-text-tertiary')}>
                      {m.changePercent === null ? 'New' : `${m.changePercent > 0 ? '+' : ''}${m.changePercent}%`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
          <Card>
            <CardHeader>
              <CardTitle>Build an export</CardTitle>
            </CardHeader>
            <p className="mb-5 text-sm text-text-secondary">
              Generate formatted financial statements directly from the server. Filter by scope and date range.
            </p>
            <div className="flex flex-col gap-5">
              <div>
                <p className="mb-2 text-sm font-medium text-text-primary">What to export</p>
                <Select
                  aria-label="Data to export"
                  className="max-w-xs"
                  options={EXPORT_SCOPE_OPTIONS}
                  value={exportScope}
                  onChange={(e) => setExportScope(e.target.value as ExportScope)}
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-text-primary">Date range</p>
                <p className="mb-2 text-xs text-text-tertiary">Leave blank to export all financial data.</p>
                <DateRangePicker from={dateFrom} to={dateTo} onChange={({ from, to }) => updateParams({ from, to })} />
              </div>

              <div className="pt-2">
                <p className="mb-3 text-sm font-medium text-text-primary">Select format & download</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    leftIcon={<Table className="size-4" />}
                    loading={exportingFormat === 'csv'}
                    onClick={() => handleExport('csv')}
                  >
                    Download CSV
                  </Button>
                  <Button
                    leftIcon={<FileSpreadsheet className="size-4" />}
                    loading={exportingFormat === 'excel'}
                    onClick={() => handleExport('excel')}
                  >
                    Download Excel (.xlsx)
                  </Button>
                  <Button
                    leftIcon={<FileText className="size-4" />}
                    loading={exportingFormat === 'pdf'}
                    onClick={() => handleExport('pdf')}
                  >
                    Download PDF Statement
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Formats Guide</CardTitle>
            </CardHeader>
            <div className="flex flex-col gap-3 text-sm">
              <div className="rounded-sm border border-border bg-surface-alt/40 p-3">
                <div className="flex items-center gap-2 font-semibold text-text-primary">
                  <Table className="size-4 text-primary-600" />
                  <span>CSV (Comma-Separated)</span>
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  Lightweight raw tabular data. Ideal for importing into spreadsheet applications, custom scripts, or accounting software.
                </p>
              </div>

              <div className="rounded-sm border border-border bg-surface-alt/40 p-3">
                <div className="flex items-center gap-2 font-semibold text-text-primary">
                  <FileSpreadsheet className="size-4 text-emerald-600" />
                  <span>Excel Workbook (.xlsx)</span>
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  Pre-styled workbook with frozen headers, formatted currency cells (INR ₹), and automated revenue, expense, and profit totals.
                </p>
              </div>

              <div className="rounded-sm border border-border bg-surface-alt/40 p-3">
                <div className="flex items-center gap-2 font-semibold text-text-primary">
                  <FileText className="size-4 text-rose-600" />
                  <span>PDF Statement</span>
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  Print-ready, multi-page financial statement featuring store branding, total summary cards, and clean line-item pagination.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}