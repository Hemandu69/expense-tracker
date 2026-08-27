import { type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface ComboboxOption {
  value: string
  label: string
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value: string | undefined
  onChange: (value: string | undefined) => void
  placeholder?: string
  emptyMessage?: string
  invalid?: boolean
  disabled?: boolean
  id?: string
  'aria-describedby'?: string
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Search…',
  emptyMessage = 'No matches',
  invalid,
  disabled,
  id,
  ...rest
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const selected = options.find((o) => o.value === value)
  const filtered = useMemo(
    () => (query ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options),
    [options, query],
  )

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const option = filtered[activeIndex]
      if (option) {
        onChange(option.value)
        setOpen(false)
        setQuery('')
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={cn(
          'flex h-10 items-center rounded-sm border bg-surface pl-3 pr-2 transition-colors',
          'focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]',
          invalid ? 'border-error-600' : 'border-border-strong',
          disabled && 'opacity-50',
        )}
      >
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className="h-full flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
          placeholder={selected ? selected.label : placeholder}
          value={open ? query : ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          {...rest}
        />
        {selected && !open && (
          <button
            type="button"
            aria-label="Clear selection"
            className="mr-1 rounded-sm p-0.5 text-text-tertiary hover:text-text-primary"
            onClick={() => onChange(undefined)}
          >
            <X className="size-3.5" />
          </button>
        )}
        <ChevronDown className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
      </div>
      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-surface py-1 shadow-md"
        >
          {filtered.length === 0 && <li className="px-3 py-2 text-sm text-text-tertiary">{emptyMessage}</li>}
          {filtered.map((option, index) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  index === activeIndex ? 'bg-primary-50' : 'hover:bg-surface-alt',
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                  setQuery('')
                }}
              >
                {option.label}
                {option.value === value && <Check className="size-4 text-primary-600" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
