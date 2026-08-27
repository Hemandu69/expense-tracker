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
import { useBudget, useCreateBudget, useUpdateBudget } from '@/hooks/useBudgets'
import { useCategories } from '@/hooks/useSettingsData'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { useFormatters } from '@/hooks/useFormatters'
import { BUDGET_PERIOD_LABELS } from '@/utils/constants'
import { type BudgetFormValues, budgetFormSchema } from '@/utils/validation/budget'

export function BudgetModal({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams<{ id: string }>()
  const close = useCloseOverlay('/budgets')
  const { data: budget, isLoading } = useBudget(mode === 'edit' ? id : undefined)
  const { data: categories = [] } = useCategories()
  const createBudget = useCreateBudget()
  const updateBudget = useUpdateBudget()
  const { currencySymbol } = useFormatters()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: { categoryId: '', period: 'monthly', limit: 0, alertThreshold: 80 },
  })

  useEffect(() => {
    if (budget) reset({ categoryId: budget.categoryId, period: budget.period, limit: budget.limit, alertThreshold: budget.alertThreshold })
  }, [budget, reset])

  function onSubmit(values: BudgetFormValues) {
    if (mode === 'create') {
      createBudget.mutate(values, { onSuccess: close })
    } else if (id) {
      updateBudget.mutate({ id, dto: values }, { onSuccess: close })
    }
  }

  const saving = createBudget.isPending || updateBudget.isPending

  return (
    <Modal
      open
      onClose={close}
      title={mode === 'create' ? 'New budget' : 'Edit budget'}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save budget
          </Button>
        </>
      }
    >
      {mode === 'edit' && isLoading ? (
        <SkeletonText lines={4} />
      ) : (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Category" error={errors.categoryId?.message} required>
            {(f) => <Select {...f} placeholder="Select category" options={categories.map((c) => ({ value: c.id, label: c.name }))} {...register('categoryId')} />}
          </FormField>
          <FormField label="Time period" error={errors.period?.message} required>
            {(f) => (
              <Select
                {...f}
                options={Object.entries(BUDGET_PERIOD_LABELS).map(([value, label]) => ({ value, label }))}
                {...register('period')}
              />
            )}
          </FormField>
          <FormField label="Spending limit" error={errors.limit?.message} required>
            {(f) => <Input {...f} prefix={currencySymbol} type="number" step="1" inputMode="decimal" {...register('limit', { valueAsNumber: true })} />}
          </FormField>
          <FormField label="Alert threshold" error={errors.alertThreshold?.message} required hint="Warn when spending reaches this percentage of the limit">
            {(f) => <Input {...f} type="number" step="1" min={1} max={100} {...register('alertThreshold', { valueAsNumber: true })} />}
          </FormField>
        </form>
      )}
    </Modal>
  )
}
