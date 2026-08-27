import { useState } from 'react'
import { Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { Input } from '@/components/ui/Input'
import { SearchInput } from '@/components/ui/SearchInput'
import { MultiSelectFilter } from '@/components/shared/MultiSelectFilter'
import type { ExpenseFilterState } from '@/hooks/useExpenseFilters'
import type { Category, PaymentMethod, Supplier } from '@/types'

export interface ExpenseFilterBarProps {
  filters: ExpenseFilterState
  onChange: (patch: Partial<ExpenseFilterState>) => void
  onReset: () => void
  hasActiveFilters: boolean
  categories: Category[]
  paymentMethods: PaymentMethod[]
  suppliers: Supplier[]
}

export function ExpenseFilterBar({ filters, onChange, onReset, hasActiveFilters, categories, paymentMethods, suppliers }: ExpenseFilterBarProps) {
  const [showFilters, setShowFilters] = useState(hasActiveFilters)

  const activeCount = [
    filters.categoryIds.length > 0,
    filters.paymentMethodIds.length > 0,
    filters.supplierIds.length > 0,
    Boolean(filters.dateFrom || filters.dateTo),
    Boolean(filters.amountMin || filters.amountMax),
  ].filter(Boolean).length

  return (
    <div className="border-b border-border p-3.5 sm:p-4">
      {/* Top Search & Filter Toggle Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          value={filters.search}
          onChange={(v) => onChange({ search: v })}
          placeholder="Search expenses by note or description…"
          className="w-full sm:max-w-md"
        />

        <div className="flex items-center gap-2">
          <Button
            variant={showFilters || hasActiveFilters ? 'primary' : 'secondary'}
            size="sm"
            leftIcon={<Filter className="size-3.5" />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters {activeCount > 0 && `(${activeCount})`}
          </Button>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" leftIcon={<X className="size-3.5" />} onClick={onReset}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Collapsible Advanced Filters Row */}
      {showFilters && (
        <div className="mt-3.5 flex flex-col gap-3 rounded-lg bg-surface-alt/60 p-3.5 border border-border sm:flex-row sm:items-center sm:flex-wrap">
          <DateRangePicker from={filters.dateFrom} to={filters.dateTo} onChange={({ from, to }) => onChange({ dateFrom: from, dateTo: to })} />

          <MultiSelectFilter
            label="Category"
            className="sm:w-44"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            selected={filters.categoryIds}
            onChange={(v) => onChange({ categoryIds: v })}
          />

          <MultiSelectFilter
            label="Paid using"
            className="sm:w-40"
            options={paymentMethods.map((p) => ({ value: p.id, label: p.name }))}
            selected={filters.paymentMethodIds}
            onChange={(v) => onChange({ paymentMethodIds: v })}
          />

          <MultiSelectFilter
            label="Supplier"
            className="sm:w-40"
            options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
            selected={filters.supplierIds}
            onChange={(v) => onChange({ supplierIds: v })}
          />

          <div className="flex items-center gap-2">
            <Input
              type="number"
              inputMode="decimal"
              aria-label="Minimum amount"
              placeholder="Min ₹"
              className="w-24"
              value={filters.amountMin}
              onChange={(e) => onChange({ amountMin: e.target.value })}
            />
            <span className="text-text-tertiary">–</span>
            <Input
              type="number"
              inputMode="decimal"
              aria-label="Maximum amount"
              placeholder="Max ₹"
              className="w-24"
              value={filters.amountMax}
              onChange={(e) => onChange({ amountMax: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  )
}