import { useMemo, useState } from 'react'
import { AlertTriangle, Edit3, PlusCircle, Power, Truck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tabs } from '@/components/ui/Tabs'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDeactivateSupplier, useSuppliersWithSpend, type SupplierWithSpend } from '@/hooks/useSuppliers'
import { useFormatters } from '@/hooks/useFormatters'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'

export function SuppliersPage() {
  const { data: suppliers, isLoading, isError } = useSuppliersWithSpend()
  const deactivateSupplier = useDeactivateSupplier()
  const openOverlay = useOpenOverlay()
  const { formatCurrency, formatDateFriendly } = useFormatters()

  const [status, setStatus] = useState<'active' | 'all'>('active')
  const [search, setSearch] = useState('')
  const [pendingDeactivateId, setPendingDeactivateId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return (suppliers ?? [])
      .filter((s) => (status === 'active' ? s.isActive : true))
      .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.totalSpend - a.totalSpend)
  }, [suppliers, status, search])

  const columns: DataTableColumn<SupplierWithSpend>[] = [
    {
      key: 'name',
      header: 'Supplier',
      render: (s) => (
        <div>
          <p className="font-medium text-text-primary">{s.name}</p>
          {s.contactName && <p className="text-xs text-text-tertiary">{s.contactName}</p>}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (s) => <Badge variant={s.isActive ? 'success' : 'neutral'}>{s.isActive ? 'Active' : 'Inactive'}</Badge> },
    { key: 'expenseCount', header: 'Expenses', align: 'right', render: (s) => s.expenseCount },
    { key: 'lastExpense', header: 'Last expense', render: (s) => (s.lastExpenseDate ? formatDateFriendly(s.lastExpenseDate) : '—') },
    { key: 'totalSpend', header: 'Total spend', align: 'right', render: (s) => <span className="tabular-nums font-semibold">{formatCurrency(s.totalSpend)}</span> },
  ]

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description="Track who your store buys from and how much you spend with each."
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/suppliers/new')}>
            Add supplier
          </Button>
        }
      />

      <Card padding="none">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            items={[{ value: 'active', label: 'Active' }, { value: 'all', label: 'All suppliers' }]}
            value={status}
            onChange={(v) => setStatus(v as 'active' | 'all')}
            className="border-b-0"
          />
          <SearchInput value={search} onChange={setSearch} placeholder="Search suppliers…" className="sm:w-64" />
        </div>

        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load suppliers" description="Something went wrong. Please try again." />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            getRowId={(s) => s.id}
            loading={isLoading}
            onRowClick={(s) => openOverlay(`/suppliers/${s.id}`)}
            rowActions={(s) => (
              <DropdownMenu
                label={`Actions for ${s.name}`}
                items={[
                  { label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/suppliers/${s.id}`) },
                  {
                    label: 'Deactivate',
                    icon: <Power className="size-4" />,
                    destructive: true,
                    disabled: !s.isActive,
                    onSelect: () => setPendingDeactivateId(s.id),
                  },
                ]}
              />
            )}
            emptyState={
              <EmptyState
                icon={<Truck className="size-5" />}
                title={search ? 'No suppliers match your search' : 'No suppliers yet'}
                description={search ? 'Try a different name.' : 'Add a supplier to start linking expenses to them.'}
                action={!search ? <Button onClick={() => openOverlay('/suppliers/new')}>Add supplier</Button> : undefined}
              />
            }
          />
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDeactivateId)}
        onClose={() => setPendingDeactivateId(null)}
        onConfirm={() => pendingDeactivateId && deactivateSupplier.mutate(pendingDeactivateId, { onSuccess: () => setPendingDeactivateId(null) })}
        title="Deactivate this supplier?"
        description="Deactivated suppliers stay on past expenses but won't appear when adding new ones."
        confirmLabel="Deactivate"
      />
    </div>
  )
}
