import { useRef, useState } from 'react'
import { Archive, CheckCircle2, DatabaseBackup, Upload } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonText } from '@/components/ui/Skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { useBackupHistory, useCreateBackup, useRestoreBackup, useValidateBackupFile } from '@/hooks/useBackup'
import { useFormatters } from '@/hooks/useFormatters'

export function BackupPage() {
  const { data: history, isLoading } = useBackupHistory()
  const createBackup = useCreateBackup()
  const validateFile = useValidateBackupFile()
  const restoreBackup = useRestoreBackup()
  const { formatDate } = useFormatters()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pendingRestore, setPendingRestore] = useState<{ recordCounts: Record<string, number>; createdAt: string } | null>(null)
  const [restoreError, setRestoreError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setRestoreError(null)
    setPendingRestore(null)
    const reader = new FileReader()
    reader.onload = () => {
      validateFile.mutate(String(reader.result), {
        onSuccess: (result) => {
          setPendingRestore(result)
          setConfirmOpen(true)
        },
        onError: (err) => setRestoreError(err instanceof Error ? err.message : 'This file could not be validated.'),
      })
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const totalRecords = pendingRestore ? Object.values(pendingRestore.recordCounts).reduce((a, b) => a + b, 0) : 0

  return (
    <div>
      <PageHeader title="Backup & restore" description="Protect your store's data with regular backups." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create a backup</CardTitle>
          </CardHeader>
          <p className="mb-4 text-sm text-text-secondary">
            Downloads a full snapshot of your expenses, revenue, budgets, suppliers and settings as a JSON file.
          </p>
          <Button leftIcon={<DatabaseBackup className="size-4" />} loading={createBackup.isPending} onClick={() => createBackup.mutate()}>
            Create backup
          </Button>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Restore from backup</CardTitle>
          </CardHeader>
          <p className="mb-4 text-sm text-text-secondary">Upload a previously downloaded backup file to restore your data.</p>
          {restoreError && (
            <Alert variant="error" title="Couldn't restore this file" className="mb-4" onDismiss={() => setRestoreError(null)}>
              {restoreError}
            </Alert>
          )}
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileSelect} />
          <Button variant="secondary" leftIcon={<Upload className="size-4" />} loading={validateFile.isPending} onClick={() => fileInputRef.current?.click()}>
            Choose backup file…
          </Button>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Backup history</CardTitle>
        </CardHeader>
        {isLoading ? (
          <SkeletonText lines={3} />
        ) : !history || history.length === 0 ? (
          <EmptyState icon={<Archive className="size-5" />} title="No backups yet" description="Create your first backup to see it listed here." />
        ) : (
          <ul className="divide-y divide-border">
            {history.map((record) => (
              <li key={record.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-100 text-success-700">
                  <CheckCircle2 className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text-primary">Backup — {formatDate(record.createdAt)}</p>
                  <p className="text-xs text-text-tertiary">
                    {record.sizeLabel} · {Object.values(record.recordCounts).reduce((a, b) => a + b, 0)} records
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => restoreBackup.mutate(undefined, { onSuccess: () => setConfirmOpen(false) })}
        title="Restore this backup?"
        description={`This backup was created on ${pendingRestore ? formatDate(pendingRestore.createdAt) : ''} and contains ${totalRecords} records. Restoring will require confirmation and cannot be undone.`}
        variant="destructive"
        confirmLabel="Restore backup"
        typedConfirmationText="RESTORE"
        loading={restoreBackup.isPending}
      />
    </div>
  )
}
