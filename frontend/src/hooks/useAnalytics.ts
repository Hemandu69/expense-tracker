import { useQuery } from '@tanstack/react-query'
import { analyticsService } from '@/services/analyticsService'
import { queryKeys } from './queryKeys'

export function useMonthOverMonth() {
  return useQuery({ queryKey: queryKeys.analytics.momComparison, queryFn: () => analyticsService.getMonthOverMonth() })
}

export function useCategoryMovers() {
  return useQuery({ queryKey: queryKeys.analytics.categoryMovers, queryFn: () => analyticsService.getCategoryMovers() })
}

export function useAnalyticsTrend(months = 6) {
  return useQuery({ queryKey: queryKeys.analytics.trend(months), queryFn: () => analyticsService.getTrend(months) })
}
