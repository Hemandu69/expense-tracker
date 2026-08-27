import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/cn'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  labelPosition?: 'left' | 'right'
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, labelPosition = 'right', id, ...props }, ref) => {
    const switchId = id ?? props.name
    const control = (
      <span
        className={cn(
          'relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border border-border-strong bg-surface-alt transition-colors',
          'has-[:checked]:border-primary-600 has-[:checked]:bg-primary-600',
          'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-focus-ring)]',
          'has-[:disabled]:opacity-50',
          className,
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          role="switch"
          aria-checked={props.checked}
          id={switchId}
          className="peer absolute inset-0 cursor-pointer opacity-0"
          {...props}
        />
        <span className="pointer-events-none ml-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
      </span>
    )

    if (!label) return control

    return (
      <label htmlFor={switchId} className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
        {labelPosition === 'left' && label}
        {control}
        {labelPosition === 'right' && label}
      </label>
    )
  },
)
Switch.displayName = 'Switch'
