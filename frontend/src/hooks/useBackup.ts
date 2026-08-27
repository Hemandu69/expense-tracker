import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { backupService } from '@/services/backupService'
import { useUiStore } from '@/store/uiStore'
import { downloadBlob } from '@/utils/download'
import { getErrorMessage } from '@/utils/errors'
import { queryKeys } from './queryKeys'

export function useBackupHistory() {
  return useQuery({ queryKey: queryKeys.backups.history, queryFn: () => backupService.listHistory() })
}

export function useCreateBackup() {
  const queryClient = useQueryClient()
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: async () => {
      const { record, json } = await backupService.createBackup()
      downloadBlob(json, `backup-${record.createdAt.slice(0, 10)}.json`, 'application/json')
      return record
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.backups.history })
      pushToast({ variant: 'success', title: 'Backup created', description: 'The backup file has been downloaded.' })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Backup failed', description: getErrorMessage(error) }),
  })
}

export function useValidateBackupFile() {
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: (content: string) => backupService.validateBackupFile(content),
    onError: (error) => pushToast({ variant: 'error', title: 'Invalid backup file', description: getErrorMessage(error) }),
  })
}

export function useRestoreBackup() {
  const pushToast = useUiStore((s) => s.pushToast)
  return useMutation({
    mutationFn: () => backupService.restoreBackup(),
    onSuccess: () => pushToast({ variant: 'success', title: 'Backup restored' }),
    onError: (error) => pushToast({ variant: 'error', title: 'Restore failed', description: getErrorMessage(error) }),
  })
}
