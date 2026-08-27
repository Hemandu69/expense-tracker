import { zodResolver } from '@hookform/resolvers/zod'
import { Wallet } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { useLogin } from '@/hooks/useAuth'
import { APP_NAME } from '@/utils/constants'
import { type LoginFormValues, loginFormSchema } from '@/utils/validation/auth'

export function LoginPage() {
  const login = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginFormSchema), defaultValues: { email: '', password: '' } })

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-md bg-primary-600 text-white">
            <Wallet className="size-5.5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-h2 text-text-primary">{APP_NAME}</h1>
            <p className="text-sm text-text-secondary">Sign in to your store dashboard</p>
          </div>
        </div>

        <form
          className="flex flex-col gap-4 rounded-md border border-border bg-surface p-6 shadow-sm"
          onSubmit={handleSubmit((values) => login.mutate(values))}
          noValidate
        >
          <FormField label="Email" error={errors.email?.message} required>
            {(f) => <Input {...f} type="email" autoComplete="email" placeholder="you@yourstore.in" {...register('email')} />}
          </FormField>
          <FormField label="Password" error={errors.password?.message} required>
            {(f) => <Input {...f} type="password" autoComplete="current-password" placeholder="••••••••" {...register('password')} />}
          </FormField>
          <Button type="submit" loading={login.isPending} className="mt-2 w-full">
            Sign in
          </Button>
          <p className="text-center text-xs text-text-tertiary">
            Any email and password works in this preview — there is no live backend yet.
          </p>
        </form>

        <p className="mt-4 text-center text-sm text-text-secondary">
          New store?{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
