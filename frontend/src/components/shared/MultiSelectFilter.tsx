import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/Checkbox'
import { cn } from '@/utils/cn'

export interface MultiSelectOption {
  value: string
  label: string
}

export interface MultiSelectFilterProps {
  label: string
  options: MultiSelectOption[]
  selected: string[]
  onChange: (values: string[]) => void
  className?: string
}

export function MultiSelectFilter({ label, options, selected, onChange, className }: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  function toggle(value: string) {
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])
  }

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-sm border bg-surface px-3 text-sm transition-colors',
          selected.length > 0 ? 'border-primary-500 text-text-primary' : 'border-border-strong text-text-tertiary',
        )}
      >
        <span className="truncate">{selected.length > 0 ? `${label} (${selected.length})` : label}</span>
        <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <div role="listbox" aria-multiselectable="true" className="absolute z-20 mt-1 max-h-64 w-56 overflow-y-auto rounded-md border border-border bg-surface p-2 shadow-md">
          {options.length === 0 && <p className="px-2 py-1.5 text-sm text-text-tertiary">No options</p>}
          {options.map((opt) => (
            <div key={opt.value} className="rounded-sm px-2 py-1.5 hover:bg-surface-alt">
              <Checkbox label={opt.label} checked={selected.includes(opt.value)} onChange={() => toggle(opt.value)} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
