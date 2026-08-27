import { useMemo, useState } from 'react'
import { AlertTriangle, Edit3, Eye, Filter, PlusCircle, Trash2, Wallet, X } from 'lucide-react'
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
  const [showFilters, setShowFilters] = useState(hasActiveFilters)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const sorted = useMemo(() => [...(revenue ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [revenue])
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize)
  const total = sorted.reduce((sum, r) => sum + r.amount, 0)

  const columns: DataTableColumn<Revenue>[] = [
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    { key: 'source', header: 'Source / Channel', render: (r) => <span className="font-semibold text-text-primary">{r.source}</span> },
    { key: 'description', header: 'Description', render: (r) => <span className="text-text-secondary">{r.description}</span> },
    { key: 'amount', header: 'Amount Received', align: 'right', render: (r) => <span className="tabular-nums font-bold text-success-700">{formatCurrency(r.amount)}</span> },
  ]

  return (
    <div>
      <PageHeader
        title="Money Received (Income)"
        description={`Total income recorded: ${formatCurrency(total)} (${sorted.length} records)`}
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/revenue/new')}>
            Record income
          </Button>
        }
      />

      <Card padding="none">
        <div className="border-b border-border p-3.5 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchInput
              value={filters.search}
              onChange={(v) => updateFilters({ search: v })}
              placeholder="Search source or description…"
              className="w-full sm:max-w-md"
            />

            <div className="flex items-center gap-2">
              <Button
                variant={showFilters || hasActiveFilters ? 'primary' : 'secondary'}
                size="sm"
                leftIcon={<Filter className="size-3.5" />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Date Filter {Boolean(filters.dateFrom || filters.dateTo) && '(Active)'}
              </Button>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" leftIcon={<X className="size-3.5" />} onClick={resetFilters}>
                  Clear
                </Button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mt-3.5 rounded-lg bg-surface-alt/60 p-3.5 border border-border">
              <DateRangePicker from={filters.dateFrom} to={filters.dateTo} onChange={({ from, to }) => updateFilters({ dateFrom: from, dateTo: to })} />
            </div>
          )}
        </div>

        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load income records" description="Something went wrong. Please try again." />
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
                  title={hasActiveFilters ? 'No income records match these filters' : 'No income recorded yet'}
                  description={hasActiveFilters ? 'Try widening your date range or clearing your search.' : 'Record your first sales entry to start tracking cash received.'}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" onClick={resetFilters}>Clear filters</Button>
                    ) : (
                      <Button onClick={() => openOverlay('/revenue/new')}>Record income</Button>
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
        title="Delete this income record?"
        description="This will permanently remove the income entry. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete income"
        loading={deleteRevenue.isPending}
      />
    </div>
  )
}