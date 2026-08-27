import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useParams, useSearchParams } from 'react-router-dom'
import { Edit3, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DatePicker } from '@/components/ui/DatePicker'
import { Drawer } from '@/components/ui/Drawer'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { SkeletonText } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useCreateRevenue, useDeleteRevenue, useRevenueItem, useUpdateRevenue } from '@/hooks/useRevenue'
import { useFormatters } from '@/hooks/useFormatters'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { todayIso } from '@/utils/format'
import { type RevenueFormValues, revenueFormSchema } from '@/utils/validation/revenue'

export function RevenueDrawer({ mode }: { mode: 'create' | 'view' }) {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const close = useCloseOverlay('/revenue')
  const { data: revenue, isLoading } = useRevenueItem(mode === 'view' ? id : undefined)
  const createRevenue = useCreateRevenue()
  const updateRevenue = useUpdateRevenue()
  const deleteRevenue = useDeleteRevenue()
  const { formatCurrency, formatDate, currencySymbol } = useFormatters()

  const [isEditing, setIsEditing] = useState(mode === 'create' || searchParams.get('edit') === '1')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RevenueFormValues>({
    resolver: zodResolver(revenueFormSchema),
    defaultValues: { date: todayIso(), amount: 0, source: '', description: '', notes: '' },
  })

  useEffect(() => {
    if (revenue) {
      reset({ date: revenue.date, amount: revenue.amount, source: revenue.source, description: revenue.description, notes: revenue.notes ?? '' })
    }
  }, [revenue, reset])

  function onSubmit(values: RevenueFormValues) {
    const dto = { ...values, notes: values.notes || undefined }
    if (mode === 'create') {
      createRevenue.mutate(dto, { onSuccess: close })
    } else if (id) {
      updateRevenue.mutate({ id, dto }, { onSuccess: () => setIsEditing(false) })
    }
  }

  const title = mode === 'create' ? 'Add revenue' : isEditing ? 'Edit revenue' : 'Revenue details'
  const saving = createRevenue.isPending || updateRevenue.isPending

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
                Save revenue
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
          <SkeletonText lines={6} />
        ) : isEditing ? (
          <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Date" error={errors.date?.message} required>
                {(f) => <DatePicker {...f} {...register('date')} />}
              </FormField>
              <FormField label="Amount" error={errors.amount?.message} required>
                {(f) => <Input {...f} prefix={currencySymbol} type="number" step="0.01" inputMode="decimal" {...register('amount', { valueAsNumber: true })} />}
              </FormField>
            </div>
            <FormField label="Source" error={errors.source?.message} required hint="e.g. In-store sales, Online orders">
              {(f) => <Input {...f} placeholder="In-store sales" {...register('source')} />}
            </FormField>
            <FormField label="Description" error={errors.description?.message} required>
              {(f) => <Input {...f} placeholder="e.g. Weekend counter sales" {...register('description')} />}
            </FormField>
            <FormField label="Notes" error={errors.notes?.message} optionalLabel>
              {(f) => <Textarea {...f} {...register('notes')} />}
            </FormField>
          </form>
        ) : revenue ? (
          <dl className="flex flex-col gap-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-text-tertiary">Amount</dt>
              <dd className="mt-0.5 tabular-nums text-h2 text-success-700">{formatCurrency(revenue.amount)}</dd>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Date" value={formatDate(revenue.date)} />
              <DetailRow label="Source" value={revenue.source} />
            </div>
            <DetailRow label="Description" value={revenue.description} />
            {revenue.notes && <DetailRow label="Notes" value={revenue.notes} />}
          </dl>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => id && deleteRevenue.mutate(id, { onSuccess: close })}
        title="Delete this revenue record?"
        description="This will permanently remove the revenue entry. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete revenue"
        loading={deleteRevenue.isPending}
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
