import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Switch } from '@/components/ui/Switch'
import { type CategoryFormValues, categoryFormSchema } from '@/utils/validation/user'

export interface NameActiveModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: CategoryFormValues) => void
  title: string
  initial?: { name: string; isActive: boolean }
  saving?: boolean
  nameLabel?: string
}

export function NameActiveModal({ open, onClose, onSubmit, title, initial, saving, nameLabel = 'Name' }: NameActiveModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({ resolver: zodResolver(categoryFormSchema), defaultValues: initial ?? { name: '', isActive: true } })

  useEffect(() => {
    if (open) reset(initial ?? { name: '', isActive: true })
  }, [open, initial, reset])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save
          </Button>
        </>
      }
    >
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormField label={nameLabel} error={errors.name?.message} required>
          {(f) => <Input {...f} {...register('name')} />}
        </FormField>
        <Switch label="Active" {...register('isActive')} />
      </form>
    </Modal>
  )
}
