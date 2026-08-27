import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'
import { getErrorMessage } from '@/utils/errors'

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser)
  const pushToast = useUiStore((s) => s.pushToast)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      setUser(user)
      pushToast({ variant: 'success', title: `Welcome back, ${user.name.split(' ')[0]}` })
      navigate('/dashboard', { replace: true })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Sign in failed', description: getErrorMessage(error) }),
  })
}

export function useRegister() {
  const setUser = useAuthStore((s) => s.setUser)
  const pushToast = useUiStore((s) => s.pushToast)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: authService.register,
    onSuccess: (user) => {
      setUser(user)
      pushToast({ variant: 'success', title: 'Account created' })
      navigate('/dashboard', { replace: true })
    },
    onError: (error) => pushToast({ variant: 'error', title: 'Could not create account', description: getErrorMessage(error) }),
  })
}

export function useLogout() {
  const clearUser = useAuthStore((s) => s.clearUser)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearUser()
      navigate('/login', { replace: true })
    },
  })
}
