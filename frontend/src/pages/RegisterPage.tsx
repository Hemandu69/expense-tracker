import { zodResolver } from '@hookform/resolvers/zod'
import { Wallet } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { useRegister } from '@/hooks/useAuth'
import { APP_NAME } from '@/utils/constants'
import { type RegisterFormValues, registerFormSchema } from '@/utils/validation/auth'

export function RegisterPage() {
  const registerAccount = useRegister()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { storeName: '', name: '', email: '', password: '', confirmPassword: '' },
  })

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-md bg-primary-600 text-white">
            <Wallet className="size-5.5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-h2 text-text-primary">Set up {APP_NAME}</h1>
            <p className="text-sm text-text-secondary">Create your store's account</p>
          </div>
        </div>

        <form
          className="flex flex-col gap-4 rounded-md border border-border bg-surface p-6 shadow-sm"
          onSubmit={handleSubmit((values) => registerAccount.mutate(values))}
          noValidate
        >
          <FormField label="Store name" error={errors.storeName?.message} required>
            {(f) => <Input {...f} placeholder="Ananya General Store" {...register('storeName')} />}
          </FormField>
          <FormField label="Your name" error={errors.name?.message} required>
            {(f) => <Input {...f} placeholder="Full name" {...register('name')} />}
          </FormField>
          <FormField label="Email" error={errors.email?.message} required>
            {(f) => <Input {...f} type="email" autoComplete="email" placeholder="you@yourstore.in" {...register('email')} />}
          </FormField>
          <FormField label="Password" error={errors.password?.message} required hint="At least 8 characters">
            {(f) => <Input {...f} type="password" autoComplete="new-password" {...register('password')} />}
          </FormField>
          <FormField label="Confirm password" error={errors.confirmPassword?.message} required>
            {(f) => <Input {...f} type="password" autoComplete="new-password" {...register('confirmPassword')} />}
          </FormField>
          <Button type="submit" loading={registerAccount.isPending} className="mt-2 w-full">
            Create account
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
