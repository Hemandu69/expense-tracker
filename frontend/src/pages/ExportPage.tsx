import { useState } from 'react'
import { Download, FileSpreadsheet, FileText, Table } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useExportHistory, useGenerateExport } from '@/hooks/useExport'
import { useFormatters } from '@/hooks/useFormatters'
import { EXPORT_SCOPE_OPTIONS, type ExportFormat, type ExportScope } from '@/services/exportService'

const FORMAT_OPTIONS: { value: ExportFormat; label: string; description: string }[] = [
  { value: 'csv', label: 'CSV', description: 'Downloads immediately, opens in any spreadsheet app.' },
  { value: 'excel', label: 'Excel (.xlsx)', description: 'Generated here; real file generation connects to the backend later.' },
  { value: 'pdf', label: 'PDF', description: 'Generated here; real file generation connects to the backend later.' },
]

const FORMAT_ICON = { csv: Table, excel: FileSpreadsheet, pdf: FileText }

export function ExportPage() {
  const [scope, setScope] = useState<ExportScope>('expenses')
  const [format, setFormat] = useState<ExportFormat>('csv')
  const [dateFrom, setDateFrom] = useState<string | null>(null)
  const [dateTo, setDateTo] = useState<string | null>(null)
  const { data: history, isLoading } = useExportHistory()
  const generateExport = useGenerateExport()
  const { formatDate } = useFormatters()

  return (
    <div>
      <PageHeader title="Export" description="Download your data as CSV, Excel or PDF." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Build an export</CardTitle>
          </CardHeader>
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
            <div>
              <p className="mb-2 text-sm font-medium text-text-primary">Format</p>
              <RadioGroup
                name="export-format"
                value={format}
                onChange={(v) => setFormat(v as ExportFormat)}
                options={FORMAT_OPTIONS}
              />
            </div>
            <Button
              leftIcon={<Download className="size-4" />}
              className="w-fit"
              loading={generateExport.isPending}
              onClick={() => generateExport.mutate({ scope, format, dateFrom: dateFrom ?? undefined, dateTo: dateTo ?? undefined })}
            >
              Generate export
            </Button>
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
                const Icon = FORMAT_ICON[record.format]
                return (
                  <li key={record.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-alt text-text-secondary">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text-primary">{record.fileName}</p>
                      <p className="text-xs text-text-tertiary">
                        {record.rowCount} rows · {formatDate(record.generatedAt)}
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
