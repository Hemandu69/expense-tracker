import { create } from 'zustand'

interface DevState {
  simulateErrors: boolean
  toggleSimulateErrors: () => void
}

export const useDevStore = create<DevState>((set) => ({
  simulateErrors: false,
  toggleSimulateErrors: () => set((s) => ({ simulateErrors: !s.simulateErrors })),
}))
