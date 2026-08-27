import { useQuery } from '@tanstack/react-query'
import { analyticsService } from '@/services/analyticsService'
import { queryKeys } from './queryKeys'

export function useMonthOverMonth(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.analytics.momComparison,
    queryFn: () => analyticsService.getMonthOverMonth(),
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCategoryMovers(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.analytics.categoryMovers,
    queryFn: () => analyticsService.getCategoryMovers(),
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
  })
}

export function useAnalyticsTrend(months = 6, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.analytics.trend(months),
    queryFn: () => analyticsService.getTrend(months),
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
  })
}