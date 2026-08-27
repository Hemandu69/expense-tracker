import type { HTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, Check, Info, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error' | 'info'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  icon?: ReactNode | false
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-alt text-text-secondary',
  success: 'bg-success-100 text-success-700',
  warning: 'bg-amber-100 text-amber-700',
  error: 'bg-error-100 text-error-700',
  info: 'bg-primary-100 text-primary-700',
}

const DEFAULT_ICONS: Record<BadgeVariant, ReactNode> = {
  neutral: null,
  success: <Check className="size-3" strokeWidth={3} aria-hidden="true" />,
  warning: <AlertTriangle className="size-3" aria-hidden="true" />,
  error: <XCircle className="size-3" aria-hidden="true" />,
  info: <Info className="size-3" aria-hidden="true" />,
}

export function Badge({ variant = 'neutral', icon, className, children, ...props }: BadgeProps) {
  const resolvedIcon = icon === false ? null : (icon ?? DEFAULT_ICONS[variant])
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium leading-4',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {resolvedIcon}
      {children}
    </span>
  )
}
