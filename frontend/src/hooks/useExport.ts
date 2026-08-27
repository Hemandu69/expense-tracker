import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ExportFormat, type ExportScope, exportService } from '@/services/exportService'
import { useUiStore } from '@/store/uiStore'
import { downloadCsv } from '@/utils/download'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useExportHistory() {
  return useQuery({ queryKey: queryKeys.exports.history, queryFn: () => exportService.listHistory() })
}

export function useGenerateExport() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: async ({
      scope,
      format,
      dateFrom,
      dateTo,
    }: {
      scope: ExportScope
      format: ExportFormat
      dateFrom?: string
      dateTo?: string
    }) => {
      const record = await exportService.generate(scope, format, dateFrom, dateTo)
      if (format === 'csv') {
        const rows = await exportService.getData(scope, dateFrom, dateTo)
        downloadCsv(rows, exportService.columnsFor(scope), record.fileName)
      }
      return record
    },
    onSuccess: (record) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exports.history })
      pushToast({
        variant: 'success',
        title: 'Export ready',
        description: record.format === 'csv' ? `${record.fileName} downloaded.` : `${record.fileName} generated — ${record.rowCount} rows.`,
      })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Export failed', description: getErrorMessage(error) }),
  })
}
