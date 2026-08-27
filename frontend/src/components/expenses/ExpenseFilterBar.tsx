import { X } from 'lucide-react'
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
  return (
    <div className="flex flex-col gap-3 border-b border-border p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        <SearchInput
          value={filters.search}
          onChange={(v) => onChange({ search: v })}
          placeholder="Search description or notes…"
          className="sm:w-64"
        />
        <MultiSelectFilter
          label="Category"
          className="sm:w-44"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
          selected={filters.categoryIds}
          onChange={(v) => onChange({ categoryIds: v })}
        />
        <MultiSelectFilter
          label="Payment method"
          className="sm:w-44"
          options={paymentMethods.map((p) => ({ value: p.id, label: p.name }))}
          selected={filters.paymentMethodIds}
          onChange={(v) => onChange({ paymentMethodIds: v })}
        />
        <MultiSelectFilter
          label="Supplier"
          className="sm:w-44"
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
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" leftIcon={<X className="size-3.5" />} onClick={onReset}>
            Clear filters
          </Button>
        )}
      </div>
      <DateRangePicker from={filters.dateFrom} to={filters.dateTo} onChange={({ from, to }) => onChange({ dateFrom: from, dateTo: to })} />
    </div>
  )
}
