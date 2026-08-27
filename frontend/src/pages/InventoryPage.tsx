import { useState } from 'react'
import { AlertTriangle, Boxes, Edit3, PlusCircle, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { useCategories } from '@/hooks/useSettingsData'
import { useDeleteInventoryItem, useInventoryWithStatus, type InventoryItemWithStatus } from '@/hooks/useInventory'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'

const STATUS_BADGE = { ok: 'success', low: 'warning', out: 'error' } as const
const STATUS_LABEL = { ok: 'In stock', low: 'Low stock', out: 'Out of stock' } as const

export function InventoryPage() {
  const { data: items, isLoading, isError } = useInventoryWithStatus()
  const { data: categories = [] } = useCategories()
  const deleteItem = useDeleteInventoryItem()
  const openOverlay = useOpenOverlay()
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const lowStockCount = (items ?? []).filter((i) => i.status !== 'ok').length

  const columns: DataTableColumn<InventoryItemWithStatus>[] = [
    {
      key: 'name',
      header: 'Item',
      render: (i) => (
        <div>
          <p className="font-medium text-text-primary">{i.name}</p>
          <p className="text-xs text-text-tertiary">{i.sku}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (i) => categories.find((c) => c.id === i.categoryId)?.name ?? '—' },
    { key: 'stock', header: 'Current stock', align: 'right', render: (i) => `${i.currentStock} ${i.unit}` },
    { key: 'reorder', header: 'Reorder level', align: 'right', render: (i) => `${i.reorderLevel} ${i.unit}` },
    { key: 'status', header: 'Status', render: (i) => <Badge variant={STATUS_BADGE[i.status]}>{STATUS_LABEL[i.status]}</Badge> },
  ]

  return (
    <div>
      <PageHeader
        title="Inventory"
        description={lowStockCount > 0 ? `${lowStockCount} item${lowStockCount === 1 ? '' : 's'} need reordering.` : 'Stock levels linked to your expense categories.'}
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/inventory/new')}>
            Add item
          </Button>
        }
      />

      <Card padding="none" className="mb-4">
        <div className="border-b border-border p-4 text-sm text-text-secondary">
          A lightweight foundation for stock tracking — enough to flag reorders and connect purchases to inventory. Full warehouse
          management is out of scope for this project.
        </div>

        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load inventory" description="Something went wrong. Please try again." />
        ) : (
          <DataTable
            columns={columns}
            rows={items ?? []}
            getRowId={(i) => i.id}
            loading={isLoading}
            rowActions={(i) => (
              <DropdownMenu
                label={`Actions for ${i.name}`}
                items={[
                  { label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/inventory/${i.id}`) },
                  { label: 'Remove', icon: <Trash2 className="size-4" />, destructive: true, onSelect: () => setPendingDeleteId(i.id) },
                ]}
              />
            )}
            emptyState={
              <EmptyState
                icon={<Boxes className="size-5" />}
                title="No inventory items yet"
                description="Add stock items to flag low inventory and connect purchases."
                action={<Button onClick={() => openOverlay('/inventory/new')}>Add item</Button>}
              />
            }
          />
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => pendingDeleteId && deleteItem.mutate(pendingDeleteId, { onSuccess: () => setPendingDeleteId(null) })}
        title="Remove this item?"
        description="This will remove the item from your inventory list. This action cannot be undone."
        variant="destructive"
        confirmLabel="Remove item"
        loading={deleteItem.isPending}
      />
    </div>
  )
}
