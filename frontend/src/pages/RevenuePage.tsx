import { useMemo, useState } from 'react'
import { AlertTriangle, Edit3, Eye, PlusCircle, Trash2, Wallet, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDeleteRevenue, useRevenueList } from '@/hooks/useRevenue'
import { useRevenueFilters } from '@/hooks/useRevenueFilters'
import { useFormatters } from '@/hooks/useFormatters'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { PAGE_SIZE } from '@/utils/constants'
import type { Revenue } from '@/types'

export function RevenuePage() {
  const { filters, updateFilters, resetFilters, hasActiveFilters, serviceFilters } = useRevenueFilters()
  const { data: revenue, isLoading, isError } = useRevenueList(serviceFilters)
  const deleteRevenue = useDeleteRevenue()
  const openOverlay = useOpenOverlay()
  const { formatCurrency, formatDate } = useFormatters()

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const sorted = useMemo(() => [...(revenue ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [revenue])
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize)
  const total = sorted.reduce((sum, r) => sum + r.amount, 0)

  const columns: DataTableColumn<Revenue>[] = [
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    { key: 'source', header: 'Source', render: (r) => r.source },
    { key: 'description', header: 'Description', render: (r) => r.description },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="tabular-nums font-semibold text-success-700">{formatCurrency(r.amount)}</span> },
  ]

  return (
    <div>
      <PageHeader
        title="Revenue"
        description={`Total recorded: ${formatCurrency(total)}`}
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/revenue/new')}>
            Add revenue
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:flex-wrap">
          <SearchInput value={filters.search} onChange={(v) => updateFilters({ search: v })} placeholder="Search source or description…" className="sm:w-64" />
          <DateRangePicker from={filters.dateFrom} to={filters.dateTo} onChange={({ from, to }) => updateFilters({ dateFrom: from, dateTo: to })} />
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" leftIcon={<X className="size-3.5" />} onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load revenue" description="Something went wrong. Please try again." />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={paged}
              getRowId={(r) => r.id}
              loading={isLoading}
              onRowClick={(r) => openOverlay(`/revenue/${r.id}`)}
              rowActions={(r) => (
                <DropdownMenu
                  label={`Actions for ${r.description}`}
                  items={[
                    { label: 'View details', icon: <Eye className="size-4" />, onSelect: () => openOverlay(`/revenue/${r.id}`) },
                    { label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/revenue/${r.id}?edit=1`) },
                    { label: 'Delete', icon: <Trash2 className="size-4" />, destructive: true, onSelect: () => setPendingDeleteId(r.id) },
                  ]}
                />
              )}
              emptyState={
                <EmptyState
                  icon={<Wallet className="size-5" />}
                  title={hasActiveFilters ? 'No revenue matches these filters' : 'No revenue recorded yet'}
                  description={hasActiveFilters ? 'Try widening your date range or clearing a filter.' : 'Record your first sale or income entry.'}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" onClick={resetFilters}>Clear filters</Button>
                    ) : (
                      <Button onClick={() => openOverlay('/revenue/new')}>Add revenue</Button>
                    )
                  }
                />
              }
            />
            <Pagination page={page} pageSize={pageSize} total={sorted.length} onPageChange={setPage} onPageSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => pendingDeleteId && deleteRevenue.mutate(pendingDeleteId, { onSuccess: () => setPendingDeleteId(null) })}
        title="Delete this revenue record?"
        description="This will permanently remove the revenue entry. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete revenue"
        loading={deleteRevenue.isPending}
      />
    </div>
  )
}
