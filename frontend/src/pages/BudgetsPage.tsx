import { useState } from 'react'
import { AlertTriangle, PlusCircle, Wallet2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { BudgetCard } from '@/components/budgets/BudgetCard'
import { useCategories } from '@/hooks/useSettingsData'
import { useBudgetsWithUsage, useDeleteBudget } from '@/hooks/useBudgets'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'

export function BudgetsPage() {
  const { data: budgets, isLoading, isError } = useBudgetsWithUsage()
  const { data: categories = [] } = useCategories()
  const deleteBudget = useDeleteBudget()
  const openOverlay = useOpenOverlay()
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  return (
    <div>
      <PageHeader
        title="Budgets"
        description="Set spending limits by category and catch overspending early."
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/budgets/new')}>
            New budget
          </Button>
        }
      />

      {isError ? (
        <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load budgets" description="Something went wrong. Please try again." />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : budgets && budgets.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {budgets.map((b) => (
            <BudgetCard
              key={b.id}
              budget={b}
              category={categories.find((c) => c.id === b.categoryId)}
              onEdit={() => openOverlay(`/budgets/${b.id}`)}
              onDelete={() => setPendingDeleteId(b.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Wallet2 className="size-5" />}
          title="No budgets set up yet"
          description="Create a budget to track spending against a limit for any category."
          action={<Button onClick={() => openOverlay('/budgets/new')}>New budget</Button>}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => pendingDeleteId && deleteBudget.mutate(pendingDeleteId, { onSuccess: () => setPendingDeleteId(null) })}
        title="Delete this budget?"
        description="This will stop tracking spending against this limit. This action cannot be undone."
        variant="destructive"
        confirmLabel="Delete budget"
        loading={deleteBudget.isPending}
      />
    </div>
  )
}
