import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { SkeletonText } from '@/components/ui/Skeleton'
import { Switch } from '@/components/ui/Switch'
import { useCreateSupplier, useSupplier, useUpdateSupplier } from '@/hooks/useSuppliers'
import { useFormatters } from '@/hooks/useFormatters'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { type SupplierFormValues, supplierFormSchema } from '@/utils/validation/supplier'

export function SupplierModal({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams<{ id: string }>()
  const close = useCloseOverlay('/suppliers')
  const { data: supplier, isLoading } = useSupplier(mode === 'edit' ? id : undefined)
  const createSupplier = useCreateSupplier()
  const updateSupplier = useUpdateSupplier()
  const { formatCurrency } = useFormatters()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: { name: '', contactName: '', phone: '', email: '', isActive: true },
  })

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name,
        contactName: supplier.contactName ?? '',
        phone: supplier.phone ?? '',
        email: supplier.email ?? '',
        isActive: supplier.isActive,
      })
    }
  }, [supplier, reset])

  function onSubmit(values: SupplierFormValues) {
    const dto = { ...values, contactName: values.contactName || undefined, phone: values.phone || undefined, email: values.email || undefined }
    if (mode === 'create') {
      createSupplier.mutate(dto, { onSuccess: close })
    } else if (id) {
      updateSupplier.mutate({ id, dto }, { onSuccess: close })
    }
  }

  const saving = createSupplier.isPending || updateSupplier.isPending

  return (
    <Modal
      open
      onClose={close}
      title={mode === 'create' ? 'Add supplier' : 'Edit supplier'}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save supplier
          </Button>
        </>
      }
    >
      {mode === 'edit' && isLoading ? (
        <SkeletonText lines={5} />
      ) : (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          {mode === 'edit' && supplier && (
            <div className="rounded-sm bg-surface-alt px-3 py-2 text-sm text-text-secondary">
              Total spend to date: <span className="tabular-nums font-semibold text-text-primary">{formatCurrency(supplier.totalSpend)}</span> across{' '}
              {supplier.expenseCount} expenses
            </div>
          )}
          <FormField label="Supplier name" error={errors.name?.message} required>
            {(f) => <Input {...f} placeholder="e.g. Radhika Wholesale Traders" {...register('name')} />}
          </FormField>
          <FormField label="Contact name" error={errors.contactName?.message} optionalLabel>
            {(f) => <Input {...f} {...register('contactName')} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Phone" error={errors.phone?.message} optionalLabel>
              {(f) => <Input {...f} type="tel" {...register('phone')} />}
            </FormField>
            <FormField label="Email" error={errors.email?.message} optionalLabel>
              {(f) => <Input {...f} type="email" {...register('email')} />}
            </FormField>
          </div>
          <Switch label="Active" {...register('isActive')} />
        </form>
      )}
    </Modal>
  )
}
