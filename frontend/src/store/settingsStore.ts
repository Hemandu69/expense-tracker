import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrencyCode } from '@/utils/format'

interface SettingsState {
  storeName: string
  storeAddress: string
  currency: CurrencyCode
  locale: string
  dateFormat: string
  defaultDashboardPeriod: string
  update: (patch: Partial<Omit<SettingsState, 'update'>>) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      storeName: 'Ananya General Store',
      storeAddress: '14 MG Road, Bengaluru, Karnataka 560001',
      currency: 'INR',
      locale: 'en-IN',
      dateFormat: 'dd MMM yyyy',
      defaultDashboardPeriod: 'this-month',
      update: (patch) => set(patch),
    }),
    { name: 'expense-tracker-settings' },
  ),
)
