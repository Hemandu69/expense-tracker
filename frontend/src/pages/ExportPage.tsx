import { useState } from 'react'
import { Download, FileSpreadsheet, FileText, Table } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useExportHistory } from '@/hooks/useExport'
import { useFormatters } from '@/hooks/useFormatters'
import { useUiStore } from '@/store/uiStore'
import { exportService, type ExportFormat, type ExportScope, EXPORT_SCOPE_OPTIONS } from '@/services/exportService'
import { getErrorMessage } from '@/utils/errors'

const FORMAT_ICON = { csv: Table, excel: FileSpreadsheet, pdf: FileText }

export function ExportPage() {
  const [scope, setScope] = useState<ExportScope>('all')
  const [dateFrom, setDateFrom] = useState<string | null>(null)
  const [dateTo, setDateTo] = useState<string | null>(null)
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null)

  const { data: history, isLoading, refetch } = useExportHistory()
  const { formatDate } = useFormatters()
  const pushToast = useUiStore((s) => s.pushToast)

  async function handleExport(format: ExportFormat) {
    try {
      setExportingFormat(format)
      await exportService.exportReport({
        scope,
        format,
        dateFrom: dateFrom ?? undefined,
        dateTo: dateTo ?? undefined,
      })
      refetch()
      pushToast({
        variant: 'success',
        title: 'Export Generated',
        description: `Your ${format.toUpperCase()} report has been downloaded.`,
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
      <PageHeader title="Export" description="Download your financial data as CSV, Excel (.xlsx), or formatted PDF statements." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Build an export</CardTitle>
          </CardHeader>
          <p className="mb-5 text-sm text-text-secondary">
            Generate and stream real-time financial statements directly from the backend.
          </p>

          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-2 text-sm font-medium text-text-primary">What to export</p>
              <Select
                aria-label="Data to export"
                className="max-w-xs"
                options={EXPORT_SCOPE_OPTIONS}
                value={scope}
                onChange={(e) => setScope(e.target.value as ExportScope)}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-text-primary">Date range</p>
              <p className="mb-2 text-xs text-text-tertiary">Leave blank to include everything.</p>
              <DateRangePicker from={dateFrom} to={dateTo} onChange={({ from, to }) => { setDateFrom(from); setDateTo(to) }} />
            </div>

            <div className="pt-2">
              <p className="mb-3 text-sm font-medium text-text-primary">Choose format & download</p>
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
            <CardTitle>Recent exports</CardTitle>
          </CardHeader>
          {isLoading ? (
            <SkeletonText lines={4} />
          ) : !history || history.length === 0 ? (
            <EmptyState icon={<Download className="size-5" />} title="No exports yet" description="Generated exports will appear here." />
          ) : (
            <ul className="divide-y divide-border">
              {history.map((record) => {
                const Icon = FORMAT_ICON[record.format] || Download
                return (
                  <li key={record.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-alt text-text-secondary">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text-primary">{record.fileName}</p>
                      <p className="text-xs text-text-tertiary">
                        {record.format.toUpperCase()} · {formatDate(record.generatedAt)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}