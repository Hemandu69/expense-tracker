import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { useCategories } from '@/hooks/useSettingsData'
import { useCreateInventoryItem, useInventoryWithStatus, useUpdateInventoryItem } from '@/hooks/useInventory'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { type InventoryItemFormValues, inventoryItemFormSchema } from '@/utils/validation/inventory'

export function InventoryItemModal({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams<{ id: string }>()
  const close = useCloseOverlay('/inventory')
  const { data: categories = [] } = useCategories()
  const { data: items, isLoading } = useInventoryWithStatus()
  const item = items?.find((i) => i.id === id)
  const createItem = useCreateInventoryItem()
  const updateItem = useUpdateInventoryItem()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InventoryItemFormValues>({
    resolver: zodResolver(inventoryItemFormSchema),
    defaultValues: { name: '', sku: '', categoryId: '', unit: '', currentStock: 0, reorderLevel: 0 },
  })

  useEffect(() => {
    if (item) {
      reset({ name: item.name, sku: item.sku, categoryId: item.categoryId ?? '', unit: item.unit, currentStock: item.currentStock, reorderLevel: item.reorderLevel })
    }
  }, [item, reset])

  function onSubmit(values: InventoryItemFormValues) {
    const dto = { ...values, categoryId: values.categoryId || undefined }
    if (mode === 'create') {
      createItem.mutate(dto, { onSuccess: close })
    } else if (id) {
      updateItem.mutate({ id, dto }, { onSuccess: close })
    }
  }

  const saving = createItem.isPending || updateItem.isPending

  return (
    <Modal
      open
      onClose={close}
      title={mode === 'create' ? 'Add inventory item' : 'Edit inventory item'}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save item
          </Button>
        </>
      }
    >
      {mode === 'edit' && isLoading ? (
        <SkeletonText lines={5} />
      ) : (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Item name" error={errors.name?.message} required>
            {(f) => <Input {...f} placeholder="e.g. Basmati Rice 5kg" {...register('name')} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="SKU" error={errors.sku?.message} required>
              {(f) => <Input {...f} {...register('sku')} />}
            </FormField>
            <FormField label="Unit" error={errors.unit?.message} required hint="e.g. bag, packet, piece">
              {(f) => <Input {...f} {...register('unit')} />}
            </FormField>
          </div>
          <FormField label="Linked category" error={errors.categoryId?.message} optionalLabel>
            {(f) => <Select {...f} placeholder="No linked category" options={categories.map((c) => ({ value: c.id, label: c.name }))} {...register('categoryId')} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Current stock" error={errors.currentStock?.message} required>
              {(f) => <Input {...f} type="number" step="1" {...register('currentStock', { valueAsNumber: true })} />}
            </FormField>
            <FormField label="Reorder level" error={errors.reorderLevel?.message} required hint="Flag as low stock below this">
              {(f) => <Input {...f} type="number" step="1" {...register('reorderLevel', { valueAsNumber: true })} />}
            </FormField>
          </div>
        </form>
      )}
    </Modal>
  )
}
