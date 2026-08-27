import { apiClient } from './apiClient'

export type ExportFormat = 'csv' | 'excel' | 'pdf'
export type ExportScope = 'expenses' | 'revenue' | 'all'

export interface ExportScopeOption {
  value: ExportScope
  label: string
}

export const EXPORT_SCOPE_OPTIONS: ExportScopeOption[] = [
  { value: 'expenses', label: 'Expenses only' },
  { value: 'revenue', label: 'Revenue only' },
  { value: 'all', label: 'All financial data' },
]

export interface ExportRecord {
  id: string
  scope: ExportScope
  format: ExportFormat
  fileName: string
  rowCount: number
  generatedAt: string
}

export interface ExportJobInput {
  scope: ExportScope
  format: ExportFormat
  dateFrom?: string
  dateTo?: string
  categoryId?: string
  paymentMethodId?: string
  supplierId?: string
}

const LOCAL_HISTORY_KEY = 'expense_tracker_export_history'

function getLocalHistory(): ExportRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLocalHistory(records: ExportRecord[]) {
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(records.slice(0, 10)))
  } catch {}
}

export const exportService = {
  async listHistory(): Promise<ExportRecord[]> {
    return getLocalHistory()
  },

  async generate(scope: ExportScope, format: ExportFormat, dateFrom?: string, dateTo?: string): Promise<ExportRecord> {
    const formatParam = format === 'excel' ? 'xlsx' : format
    const ext = format === 'excel' ? 'xlsx' : format
    const fileName = `expense-report-${new Date().toISOString().split('T')[0]}.${ext}`

    if (format !== 'csv') {
      const endpoint = `/exports/${formatParam}`
      await apiClient.download(endpoint, { dateFrom, dateTo }, fileName)
    }

    const newRecord: ExportRecord = {
      id: `exp_${Date.now()}`,
      scope,
      format,
      fileName,
      rowCount: 1,
      generatedAt: new Date().toISOString(),
    }
    const history = getLocalHistory()
    saveLocalHistory([newRecord, ...history])
    return newRecord
  },

  async exportReport(input: ExportJobInput): Promise<void> {
    const formatParam = input.format === 'excel' ? 'xlsx' : input.format
    const ext = input.format === 'excel' ? 'xlsx' : input.format
    const filename = `expense-report-${new Date().toISOString().split('T')[0]}.${ext}`
    const endpoint = `/exports/${formatParam}`

    await apiClient.download(endpoint, {
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
      categoryId: input.categoryId,
      paymentMethodId: input.paymentMethodId,
      supplierId: input.supplierId,
    }, filename)

    const history = getLocalHistory()
    const newRecord: ExportRecord = {
      id: `exp_${Date.now()}`,
      scope: input.scope,
      format: input.format,
      fileName: filename,
      rowCount: 1,
      generatedAt: new Date().toISOString(),
    }
    saveLocalHistory([newRecord, ...history])
  },

  async getData(scope: ExportScope, dateFrom?: string, dateTo?: string): Promise<any[]> {
    const res = await apiClient.get<any>('/reports', { dateFrom, dateTo })
    if (scope === 'revenue') return res.revenues || []
    return res.expenses || []
  },

  columnsFor(scope: ExportScope): { key: string; label: string }[] {
    if (scope === 'revenue') {
      return [
        { key: 'date', label: 'Date' },
        { key: 'source', label: 'Source' },
        { key: 'description', label: 'Description' },
        { key: 'amount', label: 'Amount' },
      ]
    }
    return [
      { key: 'date', label: 'Date' },
      { key: 'description', label: 'Description' },
      { key: 'categoryName', label: 'Category' },
      { key: 'paymentMethodName', label: 'Payment Method' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'amount', label: 'Amount' },
    ]
  },
}