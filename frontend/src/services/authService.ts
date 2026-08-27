import { apiClient } from './apiClient'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  storeName: string
  name: string
  email: string
  password: string
}

interface AuthResponse {
  user: User
  store: { id: string; name: string }
  token: string
}

export const authService = {
  async login({ email, password }: LoginInput): Promise<User> {
    const data = await apiClient.post<AuthResponse>('/auth/login', { email, password })
    useAuthStore.getState().setUser(data.user, data.token)
    return data.user
  },

  async register({ storeName, name, email, password }: RegisterInput): Promise<User> {
    const data = await apiClient.post<AuthResponse>('/auth/register', { storeName, name, email, password })
    useAuthStore.getState().setUser(data.user, data.token)
    return data.user
  },

  async logout(): Promise<void> {
    useAuthStore.getState().clearUser()
  },

  async getMe(): Promise<{ user: User; store: any }> {
    return apiClient.get('/auth/me')
  },
}