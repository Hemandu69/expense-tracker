import { useState } from 'react'
import { Edit3, PlusCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCategories, useCreateCategory, useUpdateCategory } from '@/hooks/useSettingsData'
import type { Category } from '@/types'
import { NameActiveModal } from './NameActiveModal'

export function CategoriesTab() {
  const { data: categories, isLoading } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const [editing, setEditing] = useState<Category | 'new' | null>(null)

  const columns: DataTableColumn<Category>[] = [
    { key: 'name', header: 'Category', render: (c) => c.name },
    { key: 'status', header: 'Status', render: (c) => <Badge variant={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'Active' : 'Inactive'}</Badge> },
  ]

  const saving = createCategory.isPending || updateCategory.isPending

  return (
    <div>
      <div className="flex items-center justify-between p-4">
        <p className="text-sm text-text-secondary">Categories used across expenses, budgets and reports.</p>
        <Button size="sm" leftIcon={<PlusCircle className="size-4" />} onClick={() => setEditing('new')}>
          Add category
        </Button>
      </div>
      <DataTable
        columns={columns}
        rows={categories ?? []}
        getRowId={(c) => c.id}
        loading={isLoading}
        rowActions={(c) => (
          <Button size="sm" variant="ghost" leftIcon={<Edit3 className="size-3.5" />} onClick={() => setEditing(c)}>
            Edit
          </Button>
        )}
        emptyState={<EmptyState icon={<PlusCircle className="size-5" />} title="No categories yet" description="Add categories to organize expenses." />}
      />

      <NameActiveModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        saving={saving}
        title={editing === 'new' ? 'Add category' : 'Edit category'}
        nameLabel="Category name"
        initial={editing && editing !== 'new' ? { name: editing.name, isActive: editing.isActive } : undefined}
        onSubmit={(values) => {
          if (editing === 'new') {
            createCategory.mutate(values, { onSuccess: () => setEditing(null) })
          } else if (editing) {
            updateCategory.mutate({ id: editing.id, dto: values }, { onSuccess: () => setEditing(null) })
          }
        }}
      />
    </div>
  )
}
