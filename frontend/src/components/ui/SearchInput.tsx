import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

export interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  'aria-label'?: string
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={props['aria-label'] ?? placeholder}
        className="h-10 w-full rounded-sm border border-border-strong bg-surface pl-9 pr-9 text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary focus:border-primary-500 focus:ring-2 focus:ring-[var(--color-focus-ring)]"
      />
      {value && (
        <IconButton
          aria-label="Clear search"
          size="sm"
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={() => onChange('')}
        >
          <X className="size-3.5" />
        </IconButton>
      )}
    </div>
  )
}
