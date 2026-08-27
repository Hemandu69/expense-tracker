import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboardService'
import type { DashboardPeriod } from '@/utils/constants'
import { queryKeys } from './queryKeys'

export function useDashboardSummary(period: DashboardPeriod) {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(period),
    queryFn: () => dashboardService.getSummary(period),
  })
}
