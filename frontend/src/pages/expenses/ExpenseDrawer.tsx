import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useParams, useSearchParams } from 'react-router-dom'
import { Edit3, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Combobox } from '@/components/ui/Combobox'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DatePicker } from '@/components/ui/DatePicker'
import { Drawer } from '@/components/ui/Drawer'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useCategories, usePaymentMethods } from '@/hooks/useSettingsData'
import { useCreateExpense, useDeleteExpense, useExpense, useUpdateExpense } from '@/hooks/useExpenses'
import { useFormatters } from '@/hooks/useFormatters'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { useSuppliersWithSpend } from '@/hooks/useSuppliers'
import { type ExpenseFormValues, expenseFormSchema } from '@/utils/validation/expense'
import { todayIso } from '@/utils/format'

export function ExpenseDrawer({ mode }: { mode: 'create' | 'view' }) {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const close = useCloseOverlay('/expenses')
  const { data: categories = [] } = useCategories()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const { data: suppliers = [] } = useSuppliersWithSpend()
  const { data: expense, isLoading } = useExpense(mode === 'view' ? id : undefined)
  const createExpense = useCreateExpense()
  const updateExpense = useUpdateExpense()
  const deleteExpense = useDeleteExpense()
  const { formatCurrency, formatDate, currencySymbol } = useFormatters()

  const [isEditing, setIsEditing] = useState(mode === 'create' || searchParams.get('edit') === '1')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: { date: todayIso(), amount: 0, categoryId: '', paymentMethodId: '', supplierId: undefined, description: '', notes: '' },
  })

  useEffect(() => {
    if (expense) {
      reset({
        date: expense.date,
        amount: expense.amount,
        categoryId: expense.categoryId,
        paymentMethodId: expense.paymentMethodId,
        supplierId: expense.supplierId,
        description: expense.description,
        notes: expense.notes ?? '',
      })
    }
  }, [expense, reset])

  function onSubmit(values: ExpenseFormValues) {
    const dto = { ...values, notes: values.notes || undefined, supplierId: values.supplierId || undefined }
    if (mode === 'create') {
      createExpense.mutate(dto, { onSuccess: close })
    } else if (id) {
      updateExpense.mutate({ id, dto }, { onSuccess: () => setIsEditing(false) })
    }
  }

  const isViewingRecurring = mode === 'view' && Boolean(expense?.recurringExpenseId)
  const title = mode === 'create' ? 'Add expense' : isEditing ? 'Edit expense' : 'Expense details'
  const saving = createExpense.isPending || updateExpense.isPending

  return (
    <>
      <Drawer
        open
        onClose={close}
        title={title}
        footer={
          isEditing ? (
            <>
              <Button variant="secondary" onClick={() => (mode === 'create' ? close() : setIsEditing(false))} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSubmit(onSubmit)} loading={saving} disabled={mode === 'view' && !isDirty}>
                Save expense
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" leftIcon={<Trash2 className="size-4" />} onClick={() => setConfirmDeleteOpen(true)}>
                Delete
              </Button>
              <Button leftIcon={<Edit3 className="size-4" />} onClick={() => setIsEditing(true)}>
                Edit
              </Button>
            </>
          )
        }
      >
        {mode === 'view' && isLoading ? (
          <SkeletonText lines={8} />
        ) : isEditing ? (
          <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
            {isViewingRecurring && (
              <Badge variant="info" className="w-fit">
                Generated from a recurring expense
              </Badge>
            )}
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Date" error={errors.date?.message} required>
                {(f) => <DatePicker {...f} {...register('date')} />}
              </FormField>
              <FormField label="Amount" error={errors.amount?.message} required>
                {(f) => <Input {...f} prefix={currencySymbol} type="number" step="0.01" inputMode="decimal" {...register('amount', { valueAsNumber: true })} />}
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Category" error={errors.categoryId?.message} required>
                {(f) => (
                  <Select
                    {...f}
                    placeholder="Select category"
                    options={categories.map((c) => ({ value: c.id, label: c.name }))}
                    {...register('categoryId')}
                  />
                )}
              </FormField>
              <FormField label="Payment method" error={errors.paymentMethodId?.message} required>
                {(f) => (
                  <Select
                    {...f}
                    placeholder="Select method"
                    options={paymentMethods.map((p) => ({ value: p.id, label: p.name }))}
                    {...register('paymentMethodId')}
                  />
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
              {(f) => <Input {...f} placeholder="e.g. Grocery restock" {...register('description')} />}
            </FormField>
            <FormField label="Notes" error={errors.notes?.message} optionalLabel>
              {(f) => <Textarea {...f} placeholder="Any extra detail worth remembering" {...register('notes')} />}
            </FormField>
          </form>
        ) : expense ? (
          <dl className="flex flex-col gap-4">
            {isViewingRecurring && (
              <Badge variant="info" className="w-fit">
                Generated from a recurring expense
              </Badge>
            )}
            <DetailRow label="Amount" value={<span className="tabular-nums text-h2 text-text-primary">{formatCurrency(expense.amount)}</span>} />
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Date" value={formatDate(expense.date)} />
              <DetailRow label="Category" value={categories.find((c) => c.id === expense.categoryId)?.name ?? '—'} />
              <DetailRow label="Payment method" value={paymentMethods.find((p) => p.id === expense.paymentMethodId)?.name ?? '—'} />
              <DetailRow label="Supplier" value={suppliers.find((s) => s.id === expense.supplierId)?.name ?? '—'} />
            </div>
            <DetailRow label="Description" value={expense.description} />
            {expense.notes && <DetailRow label="Notes" value={expense.notes} />}
          </dl>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => id && deleteExpense.mutate(id, { onSuccess: close })}
        title="Delete this expense?"
        description="This will permanently remove the expense record. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete expense"
        loading={deleteExpense.isPending}
      />
    </>
  )
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-text-tertiary">{label}</dt>
      <dd className="mt-0.5 text-sm text-text-primary">{value}</dd>
    </div>
  )
}
