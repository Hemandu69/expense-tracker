import { type InputHTMLAttributes, forwardRef } from 'react'
import { Calendar } from 'lucide-react'
import { cn } from '@/utils/cn'

export const DatePicker = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <div className="relative">
      <input
        ref={ref}
        type="date"
        className={cn(
          'h-10 w-full rounded-sm border bg-surface pl-3 pr-9 text-sm text-text-primary outline-none transition-colors',
          'focus:border-primary-500 focus:ring-2 focus:ring-[var(--color-focus-ring)]',
          props['aria-invalid'] ? 'border-error-600' : 'border-border-strong',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          '[&::-webkit-calendar-picker-indicator]:opacity-0',
          className,
        )}
        {...props}
      />
      <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
    </div>
  ),
)
DatePicker.displayName = 'DatePicker'
