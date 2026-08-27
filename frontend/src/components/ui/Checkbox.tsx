import { type InputHTMLAttributes, forwardRef } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ className, label, id, ...props }, ref) => {
  const checkboxId = id ?? props.name
  return (
    <label htmlFor={checkboxId} className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
      <span
        className={cn(
          'relative flex size-4.5 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface transition-colors',
          'has-[:checked]:border-primary-600 has-[:checked]:bg-primary-600',
          'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-focus-ring)]',
          'has-[:disabled]:opacity-50',
          className,
        )}
      >
        <input ref={ref} type="checkbox" id={checkboxId} className="peer absolute inset-0 cursor-pointer opacity-0" {...props} />
        <Check className="pointer-events-none size-3 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden="true" />
      </span>
      {label}
    </label>
  )
})
Checkbox.displayName = 'Checkbox'
