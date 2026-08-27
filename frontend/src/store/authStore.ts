import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setUser: (user: User, token?: string) => void
  clearUser: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: (user, token) => set({ user, token: token !== undefined ? token : get().token, isAuthenticated: true }),
      clearUser: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'expense-tracker-auth' },
  ),
)