import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { DatePicker } from '@/components/ui/DatePicker'
import { Drawer } from '@/components/ui/Drawer'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { Switch } from '@/components/ui/Switch'
import { useCategories, usePaymentMethods } from '@/hooks/useSettingsData'
import { useCreateRecurring, useRecurringItem, useUpdateRecurring } from '@/hooks/useRecurring'
import { useFormatters } from '@/hooks/useFormatters'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { useSuppliersWithSpend } from '@/hooks/useSuppliers'
import { RECURRING_FREQUENCY_LABELS } from '@/utils/constants'
import { todayIso } from '@/utils/format'
import { type RecurringFormValues, recurringFormSchema } from '@/utils/validation/recurring'

export function RecurringDrawer({ mode }: { mode: 'create' | 'view' }) {
  const { id } = useParams<{ id: string }>()
  const close = useCloseOverlay('/recurring')
  const { data: categories = [] } = useCategories()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const { data: suppliers = [] } = useSuppliersWithSpend()
  const { data: recurring, isLoading } = useRecurringItem(mode === 'view' ? id : undefined)
  const createRecurring = useCreateRecurring()
  const updateRecurring = useUpdateRecurring()
  const { currencySymbol } = useFormatters()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecurringFormValues>({
    resolver: zodResolver(recurringFormSchema),
    defaultValues: {
      amount: 0,
      categoryId: '',
      paymentMethodId: '',
      supplierId: undefined,
      description: '',
      frequency: 'monthly',
      startDate: todayIso(),
      endDate: '',
      isActive: true,
    },
  })

  useEffect(() => {
    if (recurring) {
      reset({
        amount: recurring.amount,
        categoryId: recurring.categoryId,
        paymentMethodId: recurring.paymentMethodId,
        supplierId: recurring.supplierId,
        description: recurring.description,
        frequency: recurring.frequency,
        startDate: recurring.startDate,
        endDate: recurring.endDate ?? '',
        isActive: recurring.isActive,
      })
    }
  }, [recurring, reset])

  function onSubmit(values: RecurringFormValues) {
    const dto = { ...values, endDate: values.endDate || undefined, supplierId: values.supplierId || undefined }
    if (mode === 'create') {
      createRecurring.mutate(dto, { onSuccess: close })
    } else if (id) {
      updateRecurring.mutate({ id, dto }, { onSuccess: close })
    }
  }

  const saving = createRecurring.isPending || updateRecurring.isPending

  return (
    <Drawer
      open
      onClose={close}
      title={mode === 'create' ? 'New recurring expense' : 'Edit recurring expense'}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save
          </Button>
        </>
      }
    >
      {mode === 'view' && isLoading ? (
        <SkeletonText lines={8} />
      ) : (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Amount" error={errors.amount?.message} required>
              {(f) => <Input {...f} prefix={currencySymbol} type="number" step="0.01" inputMode="decimal" {...register('amount', { valueAsNumber: true })} />}
            </FormField>
            <FormField label="Frequency" error={errors.frequency?.message} required>
              {(f) => (
                <Select {...f} options={Object.entries(RECURRING_FREQUENCY_LABELS).map(([value, label]) => ({ value, label }))} {...register('frequency')} />
              )}
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category" error={errors.categoryId?.message} required>
              {(f) => <Select {...f} placeholder="Select category" options={categories.map((c) => ({ value: c.id, label: c.name }))} {...register('categoryId')} />}
            </FormField>
            <FormField label="Payment method" error={errors.paymentMethodId?.message} required>
              {(f) => (
                <Select {...f} placeholder="Select method" options={paymentMethods.map((p) => ({ value: p.id, label: p.name }))} {...register('paymentMethodId')} />
              )}
            </FormField>
          </div>
          <FormField label="Supplier" error={errors.supplierId?.message} optionalLabel>
            {(f) => (
              <Controller
                name="supplierId"
                control={control}
                render={({ field }) => (
                  <Combobox
                    id={f.id}
                    aria-describedby={f['aria-describedby']}
                    invalid={Boolean(f['aria-invalid'])}
                    options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Search suppliers…"
                  />
                )}
              />
            )}
          </FormField>
          <FormField label="Description" error={errors.description?.message} required>
            {(f) => <Input {...f} placeholder="e.g. Shop rent" {...register('description')} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start date" error={errors.startDate?.message} required>
              {(f) => <DatePicker {...f} {...register('startDate')} />}
            </FormField>
            <FormField label="End date" error={errors.endDate?.message} optionalLabel hint="Leave blank if ongoing">
              {(f) => <DatePicker {...f} {...register('endDate')} />}
            </FormField>
          </div>
          <Switch label="Active" {...register('isActive')} />
        </form>
      )}
    </Drawer>
  )
}
