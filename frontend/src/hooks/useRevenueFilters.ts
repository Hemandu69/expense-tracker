import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { RevenueFilters } from '@/services/revenueService'

export interface RevenueFilterState {
  dateFrom: string | null
  dateTo: string | null
  search: string
}

export function useRevenueFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: RevenueFilterState = useMemo(
    () => ({
      dateFrom: searchParams.get('from'),
      dateTo: searchParams.get('to'),
      search: searchParams.get('q') ?? '',
    }),
    [searchParams],
  )

  const updateFilters = useCallback(
    (patch: Partial<RevenueFilterState>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const merged = { ...filters, ...patch }
          if (merged.dateFrom) next.set('from', merged.dateFrom)
          else next.delete('from')
          if (merged.dateTo) next.set('to', merged.dateTo)
          else next.delete('to')
          if (merged.search) next.set('q', merged.search)
          else next.delete('q')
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
        ;['from', 'to', 'q'].forEach((k) => next.delete(k))
        return next
      },
      { replace: true },
    )
  }, [setSearchParams])

  const hasActiveFilters = Boolean(filters.dateFrom) || Boolean(filters.dateTo) || Boolean(filters.search)

  const serviceFilters: RevenueFilters = useMemo(
    () => ({ dateFrom: filters.dateFrom ?? undefined, dateTo: filters.dateTo ?? undefined, search: filters.search || undefined }),
    [filters],
  )

  return { filters, updateFilters, resetFilters, hasActiveFilters, serviceFilters }
}
