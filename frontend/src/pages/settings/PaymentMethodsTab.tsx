import { useState } from 'react'
import { Edit3, PlusCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCreatePaymentMethod, usePaymentMethods, useUpdatePaymentMethod } from '@/hooks/useSettingsData'
import type { PaymentMethod } from '@/types'
import { NameActiveModal } from './NameActiveModal'

export function PaymentMethodsTab() {
  const { data: methods, isLoading } = usePaymentMethods()
  const createMethod = useCreatePaymentMethod()
  const updateMethod = useUpdatePaymentMethod()
  const [editing, setEditing] = useState<PaymentMethod | 'new' | null>(null)

  const columns: DataTableColumn<PaymentMethod>[] = [
    { key: 'name', header: 'Payment method', render: (p) => p.name },
    { key: 'status', header: 'Status', render: (p) => <Badge variant={p.isActive ? 'success' : 'neutral'}>{p.isActive ? 'Active' : 'Inactive'}</Badge> },
  ]

  const saving = createMethod.isPending || updateMethod.isPending

  return (
    <div>
      <div className="flex items-center justify-between p-4">
        <p className="text-sm text-text-secondary">Payment methods available when recording an expense.</p>
        <Button size="sm" leftIcon={<PlusCircle className="size-4" />} onClick={() => setEditing('new')}>
          Add payment method
        </Button>
      </div>
      <DataTable
        columns={columns}
        rows={methods ?? []}
        getRowId={(p) => p.id}
        loading={isLoading}
        rowActions={(p) => (
          <Button size="sm" variant="ghost" leftIcon={<Edit3 className="size-3.5" />} onClick={() => setEditing(p)}>
            Edit
          </Button>
        )}
        emptyState={<EmptyState icon={<PlusCircle className="size-5" />} title="No payment methods yet" description="Add methods your store accepts." />}
      />

      <NameActiveModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        saving={saving}
        title={editing === 'new' ? 'Add payment method' : 'Edit payment method'}
        nameLabel="Method name"
        initial={editing && editing !== 'new' ? { name: editing.name, isActive: editing.isActive } : undefined}
        onSubmit={(values) => {
          if (editing === 'new') {
            createMethod.mutate(values, { onSuccess: () => setEditing(null) })
          } else if (editing) {
            updateMethod.mutate({ id: editing.id, dto: values }, { onSuccess: () => setEditing(null) })
          }
        }}
      />
    </div>
  )
}
