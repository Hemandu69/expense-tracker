import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from './IconButton'
import { Select } from './Select'

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
}

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }: PaginationProps) {
  const totalPages = Math.max(Math.ceil(total / pageSize), 1)
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-text-secondary">
        {total === 0 ? 'No results' : `Showing ${from}–${to} of ${total}`}
      </p>
      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <Select
            aria-label="Rows per page"
            className="h-8 w-auto pl-2 pr-7 text-xs"
            options={[
              { value: '10', label: '10 / page' },
              { value: '25', label: '25 / page' },
              { value: '50', label: '50 / page' },
            ]}
            value={String(pageSize)}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          />
        )}
        <div className="flex items-center gap-1">
          <IconButton aria-label="Previous page" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft className="size-4" />
          </IconButton>
          <span className="min-w-16 text-center text-sm text-text-secondary">
            Page {page} of {totalPages}
          </span>
          <IconButton aria-label="Next page" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            <ChevronRight className="size-4" />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
