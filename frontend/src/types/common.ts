export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiError {
  message: string
  code?: string
  fieldErrors?: Record<string, string>
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export type SortDirection = 'asc' | 'desc'

export interface DateRange {
  from: string | null
  to: string | null
}
