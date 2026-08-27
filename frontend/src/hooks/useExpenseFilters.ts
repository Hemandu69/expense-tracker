import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { ExpenseFilters } from '@/services/expenseService'

export interface ExpenseFilterState {
  dateFrom: string | null
  dateTo: string | null
  categoryIds: string[]
  paymentMethodIds: string[]
  supplierIds: string[]
  amountMin: string
  amountMax: string
  search: string
}

const LIST_KEYS = { categoryIds: 'categories', paymentMethodIds: 'payment', supplierIds: 'suppliers' } as const

export function useExpenseFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: ExpenseFilterState = useMemo(
    () => ({
      dateFrom: searchParams.get('from'),
      dateTo: searchParams.get('to'),
      categoryIds: searchParams.get(LIST_KEYS.categoryIds)?.split(',').filter(Boolean) ?? [],
      paymentMethodIds: searchParams.get(LIST_KEYS.paymentMethodIds)?.split(',').filter(Boolean) ?? [],
      supplierIds: searchParams.get(LIST_KEYS.supplierIds)?.split(',').filter(Boolean) ?? [],
      amountMin: searchParams.get('min') ?? '',
      amountMax: searchParams.get('max') ?? '',
      search: searchParams.get('q') ?? '',
    }),
    [searchParams],
  )

  const updateFilters = useCallback(
    (patch: Partial<ExpenseFilterState>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('page')
          const merged = { ...filters, ...patch }
          setOrDelete(next, 'from', merged.dateFrom)
          setOrDelete(next, 'to', merged.dateTo)
          setOrDelete(next, LIST_KEYS.categoryIds, merged.categoryIds.length ? merged.categoryIds.join(',') : null)
          setOrDelete(next, LIST_KEYS.paymentMethodIds, merged.paymentMethodIds.length ? merged.paymentMethodIds.join(',') : null)
          setOrDelete(next, LIST_KEYS.supplierIds, merged.supplierIds.length ? merged.supplierIds.join(',') : null)
          setOrDelete(next, 'min', merged.amountMin || null)
          setOrDelete(next, 'max', merged.amountMax || null)
          setOrDelete(next, 'q', merged.search || null)
          return next
        },
        { replace: true },
      )
    },
    [filters, setSearchParams],
  )

  const resetFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        ;['from', 'to', LIST_KEYS.categoryIds, LIST_KEYS.paymentMethodIds, LIST_KEYS.supplierIds, 'min', 'max', 'q', 'page'].forEach((key) =>
          next.delete(key),
        )
        return next
      },
      { replace: true },
    )
  }, [setSearchParams])

  const hasActiveFilters =
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    filters.categoryIds.length > 0 ||
    filters.paymentMethodIds.length > 0 ||
    filters.supplierIds.length > 0 ||
    Boolean(filters.amountMin) ||
    Boolean(filters.amountMax) ||
    Boolean(filters.search)

  const serviceFilters: ExpenseFilters = useMemo(
    () => ({
      dateFrom: filters.dateFrom ?? undefined,
      dateTo: filters.dateTo ?? undefined,
      categoryIds: filters.categoryIds.length ? filters.categoryIds : undefined,
      paymentMethodIds: filters.paymentMethodIds.length ? filters.paymentMethodIds : undefined,
      supplierIds: filters.supplierIds.length ? filters.supplierIds : undefined,
      amountMin: filters.amountMin ? Number(filters.amountMin) : undefined,
      amountMax: filters.amountMax ? Number(filters.amountMax) : undefined,
      search: filters.search || undefined,
    }),
    [filters],
  )

  return { filters, updateFilters, resetFilters, hasActiveFilters, serviceFilters }
}

function setOrDelete(params: URLSearchParams, key: string, value: string | null) {
  if (value) {
    params.set(key, value)
  } else {
    params.delete(key)
  }
}
