import { apiClient } from './apiClient'

export interface BackupRecord {
  id: string
  fileName: string
  fileSize: number
  sizeLabel: string
  recordCounts: Record<string, number>
  createdAt: string
}

export interface BackupValidation {
  valid: boolean
  error?: string
  recordCounts: Record<string, number>
  createdAt: string
}

const LOCAL_BACKUP_HISTORY = 'expense_tracker_backup_history'

function getLocalBackups(): BackupRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_HISTORY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLocalBackups(records: BackupRecord[]) {
  try {
    localStorage.setItem(LOCAL_BACKUP_HISTORY, JSON.stringify(records.slice(0, 10)))
  } catch {}
}

let pendingRestoreData: any = null

export const backupService = {
  async listHistory(): Promise<BackupRecord[]> {
    return getLocalBackups()
  },

  async createBackup(): Promise<{ record: BackupRecord; json: string }> {
    const data = await apiClient.get<any>('/backup/export')
    const json = JSON.stringify(data, null, 2)
    const sizeKb = Math.max(1, Math.round(json.length / 1024))
    const record: BackupRecord = {
      id: `backup_${Date.now()}`,
      fileName: `backup-${new Date().toISOString().slice(0, 10)}.json`,
      fileSize: json.length,
      sizeLabel: `${sizeKb} KB`,
      recordCounts: {
        expenses: data.expenses?.length || 0,
        revenue: data.revenue?.length || 0,
        categories: data.categories?.length || 0,
        paymentMethods: data.paymentMethods?.length || 0,
        suppliers: data.suppliers?.length || 0,
        budgets: data.budgets?.length || 0,
        recurring: data.recurringExpenses?.length || 0,
        inventory: data.inventory?.length || 0,
      },
      createdAt: new Date().toISOString(),
    }

    const history = getLocalBackups()
    saveLocalBackups([record, ...history])

    return { record, json }
  },

  async validateBackupFile(content: string): Promise<BackupValidation> {
    try {
      const parsed = JSON.parse(content)
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure')
      }
      if (!Array.isArray(parsed.categories) && !Array.isArray(parsed.expenses)) {
        throw new Error('Backup is missing required store data')
      }
      pendingRestoreData = parsed
      return {
        valid: true,
        recordCounts: {
          expenses: parsed.expenses?.length || 0,
          revenue: parsed.revenue?.length || 0,
          categories: parsed.categories?.length || 0,
          paymentMethods: parsed.paymentMethods?.length || 0,
          suppliers: parsed.suppliers?.length || 0,
          budgets: parsed.budgets?.length || 0,
          recurring: parsed.recurringExpenses?.length || 0,
          inventory: parsed.inventory?.length || 0,
        },
        createdAt: parsed.exportedAt || new Date().toISOString(),
      }
    } catch (err: any) {
      pendingRestoreData = null
      throw new Error(err.message || 'Corrupted or unreadable backup file')
    }
  },

  async restoreBackup(backupData?: any): Promise<{ restoredCount: number; message: string }> {
    const payload = backupData || pendingRestoreData
    if (!payload) {
      throw new Error('No validated backup payload to restore')
    }
    const result = await apiClient.post<{ restoredCount: number; message: string }>('/backup/restore', payload)
    pendingRestoreData = null
    return result
  },
}