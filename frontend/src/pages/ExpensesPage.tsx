import { useMemo, useState } from 'react'
import { AlertTriangle, Edit3, Eye, PlusCircle, Receipt, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageHeader } from '@/components/layout/PageHeader'
import { ExpenseFilterBar } from '@/components/expenses/ExpenseFilterBar'
import { useCategories, usePaymentMethods } from '@/hooks/useSettingsData'
import { useDeleteExpense, useExpenses } from '@/hooks/useExpenses'
import { useExpenseFilters } from '@/hooks/useExpenseFilters'
import { useFormatters } from '@/hooks/useFormatters'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { useSuppliersWithSpend } from '@/hooks/useSuppliers'
import { PAGE_SIZE } from '@/utils/constants'
import type { Expense } from '@/types'

export function ExpensesPage() {
  const { filters, updateFilters, resetFilters, hasActiveFilters, serviceFilters } = useExpenseFilters()
  const { data: expenses, isLoading, isError } = useExpenses(serviceFilters)
  const { data: categories = [] } = useCategories()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const { data: suppliers = [] } = useSuppliersWithSpend()
  const deleteExpense = useDeleteExpense()
  const openOverlay = useOpenOverlay()
  const { formatCurrency, formatDate } = useFormatters()

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const sorted = useMemo(() => [...(expenses ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [expenses])
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize)
  const totalSpent = sorted.reduce((sum, e) => sum + e.amount, 0)

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Uncategorized'
  const paymentName = (id: string) => paymentMethods.find((p) => p.id === id)?.name ?? 'Other'
  const supplierName = (id?: string) => (id ? (suppliers.find((s) => s.id === id)?.name ?? '—') : '—')

  const columns: DataTableColumn<Expense>[] = [
    { key: 'date', header: 'Date', sortable: false, render: (e) => formatDate(e.date) },
    {
      key: 'description',
      header: 'Description',
      render: (e) => (
        <div>
          <p className="font-semibold text-text-primary">{e.description}</p>
          {e.recurringExpenseId && (
            <Badge variant="info" className="mt-0.5">
              Regular payment
            </Badge>
          )}
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (e) => <span className="font-medium text-text-secondary">{categoryName(e.categoryId)}</span> },
    { key: 'payment', header: 'Paid Using', render: (e) => paymentName(e.paymentMethodId) },
    { key: 'supplier', header: 'Supplier', render: (e) => supplierName(e.supplierId) },
    {
      key: 'amount',
      header: 'Amount Spent',
      align: 'right',
      render: (e) => <span className="tabular-nums font-bold text-error-700">{formatCurrency(e.amount)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Money Spent (Expenses)"
        description={`Total spent: ${formatCurrency(totalSpent)} (${sorted.length} recorded)`}
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/expenses/new')}>
            Record expense
          </Button>
        }
      />

      <Card padding="none">
        <ExpenseFilterBar
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
          categories={categories}
          paymentMethods={paymentMethods}
          suppliers={suppliers}
        />

        {isError ? (
          <EmptyState
            icon={<AlertTriangle className="size-5" />}
            title="Couldn't load expenses"
            description="Something went wrong fetching your expenses. Please try again."
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={paged}
              getRowId={(e) => e.id}
              loading={isLoading}
              onRowClick={(e) => openOverlay(`/expenses/${e.id}`)}
              rowActions={(e) => (
                <DropdownMenu
                  label={`Actions for ${e.description}`}
                  items={[
                    { label: 'View details', icon: <Eye className="size-4" />, onSelect: () => openOverlay(`/expenses/${e.id}`) },
                    { label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/expenses/${e.id}?edit=1`) },
                    { label: 'Delete', icon: <Trash2 className="size-4" />, destructive: true, onSelect: () => setPendingDeleteId(e.id) },
                  ]}
                />
              )}
              emptyState={
                <EmptyState
                  icon={<Receipt className="size-5" />}
                  title={hasActiveFilters ? 'No expenses match these filters' : 'No expenses recorded yet'}
                  description={
                    hasActiveFilters
                      ? 'Try widening your date range or clearing a filter.'
                      : 'Add your first expense to start tracking where your money goes.'
                  }
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" onClick={resetFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button onClick={() => openOverlay('/expenses/new')}>Record expense</Button>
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
        onConfirm={() => {
          if (pendingDeleteId) deleteExpense.mutate(pendingDeleteId, { onSuccess: () => setPendingDeleteId(null) })
        }}
        title="Delete this expense?"
        description="This will permanently remove the expense record. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete expense"
        loading={deleteExpense.isPending}
      />
    </div>
  )
}