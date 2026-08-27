import { useState } from 'react'
import { Button } from './Button'
import { Input } from './Input'
import { Modal } from './Modal'

export interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  loading?: boolean
  typedConfirmationText?: string
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  loading,
  typedConfirmationText,
}: ConfirmDialogProps) {
  const [typedValue, setTypedValue] = useState('')
  const requiresTyping = Boolean(typedConfirmationText)
  const canConfirm = !requiresTyping || typedValue.trim() === typedConfirmationText

  function handleClose() {
    setTypedValue('')
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={title} size="sm">
      <p className="text-sm text-text-secondary">{description}</p>
      {requiresTyping && (
        <div className="mt-4">
          <label htmlFor="confirm-typed-input" className="mb-1.5 block text-sm font-medium text-text-primary">
            Type <span className="font-mono font-semibold">{typedConfirmationText}</span> to confirm
          </label>
          <Input
            id="confirm-typed-input"
            value={typedValue}
            onChange={(e) => setTypedValue(e.target.value)}
            autoComplete="off"
          />
        </div>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant === 'destructive' ? 'destructive' : 'primary'}
          onClick={onConfirm}
          loading={loading}
          disabled={!canConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
