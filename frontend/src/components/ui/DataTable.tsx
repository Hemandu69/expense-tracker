import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { SkeletonTableRows } from './Skeleton'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right'
  className?: string
  headerClassName?: string
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  loading?: boolean
  sortKey?: string
  sortDirection?: 'asc' | 'desc'
  onSortChange?: (key: string) => void
  onRowClick?: (row: T) => void
  rowActions?: (row: T) => ReactNode
  emptyState?: ReactNode
  skeletonRows?: number
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  loading,
  sortKey,
  sortDirection,
  onSortChange,
  onRowClick,
  rowActions,
  emptyState,
  skeletonRows = 6,
}: DataTableProps<T>) {
  const columnCount = columns.length + (rowActions ? 1 : 0)

  return (
    <div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={sortKey === col.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                className={cn(
                  'whitespace-nowrap px-4 py-3 text-caption uppercase text-text-tertiary',
                  col.align === 'right' && 'text-right',
                  col.headerClassName,
                )}
              >
                {col.sortable && onSortChange ? (
                  <button
                    type="button"
                    onClick={() => onSortChange(col.key)}
                    className={cn('inline-flex items-center gap-1 hover:text-text-secondary', col.align === 'right' && 'flex-row-reverse')}
                  >
                    {col.header}
                    {sortKey === col.key ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp className="size-3" />
                      ) : (
                        <ArrowDown className="size-3" />
                      )
                    ) : (
                      <ArrowUpDown className="size-3 opacity-40" />
                    )}
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
            {rowActions && (
              <th scope="col" className="w-10 px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <SkeletonTableRows rows={skeletonRows} columns={columnCount} />
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columnCount}>{emptyState}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'border-b border-border last:border-0 transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-surface-alt',
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3 text-text-primary', col.align === 'right' && 'text-right', col.className)}>
                    {col.render(row)}
                  </td>
                ))}
                {rowActions && (
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    {rowActions(row)}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
        </table>
      </div>
    </div>
  )
}
