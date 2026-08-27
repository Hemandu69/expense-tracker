import type { HTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  title?: string
  onDismiss?: () => void
  action?: ReactNode
}

const VARIANT_CLASSES: Record<AlertVariant, { container: string; icon: ReactNode }> = {
  info: { container: 'bg-primary-50 border-primary-100 text-primary-900', icon: <Info className="size-5 text-primary-600" aria-hidden="true" /> },
  success: {
    container: 'bg-success-50 border-success-100 text-success-700',
    icon: <CheckCircle2 className="size-5 text-success-600" aria-hidden="true" />,
  },
  warning: {
    container: 'bg-amber-50 border-amber-100 text-amber-700',
    icon: <AlertTriangle className="size-5 text-amber-600" aria-hidden="true" />,
  },
  error: { container: 'bg-error-50 border-error-100 text-error-700', icon: <XCircle className="size-5 text-error-600" aria-hidden="true" /> },
}

export function Alert({ variant = 'info', title, onDismiss, action, className, children, ...props }: AlertProps) {
  const { container, icon } = VARIANT_CLASSES[variant]
  return (
    <div role="alert" className={cn('flex gap-3 rounded-md border p-4 text-sm', container, className)} {...props}>
      <div className="shrink-0">{icon}</div>
      <div className="flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn('text-text-secondary', title && 'mt-1')}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
      {onDismiss && (
        <IconButton aria-label="Dismiss" size="sm" onClick={onDismiss} className="shrink-0 -mr-1 -mt-1">
          <X className="size-4" />
        </IconButton>
      )}
    </div>
  )
}
