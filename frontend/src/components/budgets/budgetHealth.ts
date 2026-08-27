import type { BudgetHealth } from '@/types'

export const BUDGET_HEALTH_LABEL: Record<BudgetHealth, string> = {
  healthy: 'Healthy',
  approaching: 'Approaching limit',
  exceeded: 'Exceeded',
}

export const BUDGET_HEALTH_BADGE_VARIANT: Record<BudgetHealth, 'success' | 'warning' | 'error'> = {
  healthy: 'success',
  approaching: 'warning',
  exceeded: 'error',
}

export const BUDGET_HEALTH_BAR_CLASS: Record<BudgetHealth, string> = {
  healthy: 'bg-success-600',
  approaching: 'bg-amber-500',
  exceeded: 'bg-error-600',
}
