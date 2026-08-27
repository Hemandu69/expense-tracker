import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/cn'
import type { ButtonVariant } from './Button'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Extract<ButtonVariant, 'primary' | 'secondary' | 'ghost' | 'destructive'>
  size?: 'sm' | 'md'
  'aria-label': string
}

const VARIANT_CLASSES: Record<string, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700',
  secondary: 'bg-surface text-text-primary border border-border-strong hover:bg-surface-alt',
  ghost: 'bg-transparent text-text-secondary hover:bg-surface-alt hover:text-text-primary',
  destructive: 'bg-transparent text-error-600 hover:bg-error-50',
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'size-8',
  md: 'size-10',
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ variant = 'ghost', size = 'md', className, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-sm transition-colors',
        'focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
)
IconButton.displayName = 'IconButton'
