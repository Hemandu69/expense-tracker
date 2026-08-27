import { type ReactNode, useId } from 'react'
import { cn } from '@/utils/cn'

export interface FormFieldProps {
  label: string
  htmlFor?: string
  error?: string
  hint?: string
  required?: boolean
  optionalLabel?: boolean
  className?: string
  children: (fieldProps: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode
}

export function FormField({ label, htmlFor, error, hint, required, optionalLabel, className, children }: FormFieldProps) {
  const generatedId = useId()
  const id = htmlFor ?? generatedId
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between text-sm font-medium text-text-primary">
        <span>
          {label}
          {required && (
            <span className="text-error-600" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </span>
        {optionalLabel && !required && <span className="text-xs font-normal text-text-tertiary">Optional</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error) || undefined, 'aria-describedby': describedBy })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-text-tertiary">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-error-700">
          {error}
        </p>
      )}
    </div>
  )
}
