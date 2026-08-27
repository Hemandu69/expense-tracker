import { useQuery } from '@tanstack/react-query'
import { type ReportType, reportsService } from '@/services/reportsService'
import type { ResolvedRange } from '@/services/dateRanges'
import { queryKeys } from './queryKeys'

export function useReport(type: ReportType, range: ResolvedRange) {
  return useQuery({
    queryKey: queryKeys.reports.report(type, range.from, range.to),
    queryFn: () => reportsService.getReport(type, range),
  })
}
