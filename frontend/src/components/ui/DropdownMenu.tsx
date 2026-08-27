import { type ReactNode, useEffect, useRef, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

export interface DropdownMenuItem {
  label: string
  onSelect: () => void
  icon?: ReactNode
  destructive?: boolean
  disabled?: boolean
}

export interface DropdownMenuProps {
  items: DropdownMenuItem[]
  trigger?: ReactNode
  align?: 'left' | 'right'
  label?: string
}

export function DropdownMenu({ items, trigger, align = 'right', label = 'Open menu' }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="relative inline-block" ref={containerRef}>
      <span onClick={() => setOpen((v) => !v)}>
        {trigger ?? (
          <IconButton aria-label={label} size="sm" aria-haspopup="menu" aria-expanded={open}>
            <MoreHorizontal className="size-4" />
          </IconButton>
        )}
      </span>
      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-20 mt-1 min-w-40 overflow-hidden rounded-md border border-border bg-surface py-1 shadow-md animate-fade-in',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
              className={cn(
                'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors disabled:opacity-50',
                item.destructive ? 'text-error-700 hover:bg-error-50' : 'text-text-primary hover:bg-surface-alt',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
