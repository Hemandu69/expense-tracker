import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useUiStore } from '@/store/uiStore'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

const VARIANT_CLASSES = {
  success: 'border-success-100 bg-success-50 text-success-700',
  error: 'border-error-100 bg-error-50 text-error-700',
  info: 'border-primary-100 bg-primary-50 text-primary-900',
}

const VARIANT_ICON = {
  success: <CheckCircle2 className="size-5 text-success-600" aria-hidden="true" />,
  error: <XCircle className="size-5 text-error-600" aria-hidden="true" />,
  info: <Info className="size-5 text-primary-600" aria-hidden="true" />,
}

export function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts)
  const dismissToast = useUiStore((s) => s.dismissToast)

  if (toasts.length === 0) return null

  return createPortal(
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} id={toast.id} variant={toast.variant} title={toast.title} description={toast.description} onDismiss={dismissToast} />
      ))}
    </div>,
    document.body,
  )
}

function ToastItem({
  id,
  variant,
  title,
  description,
  onDismiss,
}: {
  id: string
  variant: 'success' | 'error' | 'info'
  title: string
  description?: string
  onDismiss: (id: string) => void
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), 5000)
    return () => clearTimeout(timer)
  }, [id, onDismiss])

  return (
    <div className={cn('flex items-start gap-3 rounded-md border p-3.5 shadow-lg animate-slide-in-right', VARIANT_CLASSES[variant])}>
      {VARIANT_ICON[variant]}
      <div className="flex-1 text-sm">
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-0.5 text-text-secondary">{description}</p>}
      </div>
      <IconButton aria-label="Dismiss notification" size="sm" onClick={() => onDismiss(id)}>
        <X className="size-4" />
      </IconButton>
    </div>
  )
}
