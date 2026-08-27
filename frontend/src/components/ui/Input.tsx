import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  prefix?: string
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, prefix, invalid, ...props }, ref) => {
  if (prefix) {
    return (
      <div
        className={cn(
          'flex h-10 items-center rounded-sm border bg-surface transition-colors',
          'focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]',
          invalid || props['aria-invalid'] ? 'border-error-600' : 'border-border-strong',
          props.disabled && 'opacity-50',
        )}
      >
        <span className="pl-3 pr-1 text-sm text-text-tertiary select-none">{prefix}</span>
        <input
          ref={ref}
          className={cn('h-full flex-1 bg-transparent pr-3 text-sm text-text-primary outline-none placeholder:text-text-tertiary', className)}
          {...props}
        />
      </div>
    )
  }

  return (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full rounded-sm border bg-surface px-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary',
        'focus:border-primary-500 focus:ring-2 focus:ring-[var(--color-focus-ring)]',
        invalid || props['aria-invalid'] ? 'border-error-600' : 'border-border-strong',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    />
  )
})
Input.displayName = 'Input'
