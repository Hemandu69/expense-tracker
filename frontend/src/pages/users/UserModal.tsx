import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { SkeletonText } from '@/components/ui/Skeleton'
import { Switch } from '@/components/ui/Switch'
import { useCreateUser, useUpdateUser, useUsers } from '@/hooks/useUsers'
import { useCloseOverlay } from '@/hooks/useOverlayNavigation'
import { USER_ROLE_LABELS } from '@/utils/constants'
import { type UserFormValues, userFormSchema } from '@/utils/validation/user'

export function UserModal({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams<{ id: string }>()
  const close = useCloseOverlay('/users')
  const { data: users, isLoading } = useUsers()
  const user = users?.find((u) => u.id === id)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { name: '', email: '', role: 'staff', isActive: true },
  })

  useEffect(() => {
    if (user) reset({ name: user.name, email: user.email, role: user.role, isActive: user.isActive })
  }, [user, reset])

  function onSubmit(values: UserFormValues) {
    if (mode === 'create') {
      createUser.mutate(values, { onSuccess: close })
    } else if (id) {
      updateUser.mutate({ id, dto: values }, { onSuccess: close })
    }
  }

  const saving = createUser.isPending || updateUser.isPending

  return (
    <Modal
      open
      onClose={close}
      title={mode === 'create' ? 'Invite user' : 'Edit user'}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Save
          </Button>
        </>
      }
    >
      {mode === 'edit' && isLoading ? (
        <SkeletonText lines={4} />
      ) : (
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Name" error={errors.name?.message} required>
            {(f) => <Input {...f} {...register('name')} />}
          </FormField>
          <FormField label="Email" error={errors.email?.message} required>
            {(f) => <Input {...f} type="email" {...register('email')} />}
          </FormField>
          <FormField label="Role" error={errors.role?.message} required>
            {(f) => <Select {...f} options={Object.entries(USER_ROLE_LABELS).map(([value, label]) => ({ value, label }))} {...register('role')} />}
          </FormField>
          <Switch label="Active" {...register('isActive')} />
        </form>
      )}
    </Modal>
  )
}
