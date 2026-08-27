import { type KeyboardEvent, useRef } from 'react'
import { cn } from '@/utils/cn'

export interface TabItem {
  value: string
  label: string
  icon?: React.ReactNode
}

export interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function Tabs({ items, value, onChange, className }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((t) => t.value === value)
    if (index === -1) return
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % items.length
    if (e.key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length
    if (e.key === 'Home') nextIndex = 0
    if (e.key === 'End') nextIndex = items.length - 1
    if (nextIndex !== null) {
      e.preventDefault()
      const next = items[nextIndex]
      if (next) {
        onChange(next.value)
        refs.current[next.value]?.focus()
      }
    }
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      className={cn('flex items-center gap-1 border-b border-border overflow-x-auto scrollbar-thin', className)}
    >
      {items.map((tab) => {
        const selected = tab.value === value
        return (
          <button
            key={tab.value}
            ref={(el) => {
              refs.current[tab.value] = el
            }}
            role="tab"
            type="button"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={cn(
              'relative flex shrink-0 items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none',
              selected ? 'text-primary-700' : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {tab.icon}
            {tab.label}
            {selected && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary-600" />}
          </button>
        )
      })}
    </div>
  )
}
