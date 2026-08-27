import { useDevStore } from '@/store/devStore'
import type { ApiError } from '@/types'

function randomLatency(): number {
  return 300 + Math.random() * 500
}

export function delay(ms = randomLatency()): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class MockApiError extends Error implements ApiError {
  code?: string
  fieldErrors?: Record<string, string>
  constructor(message: string, code?: string) {
    super(message)
    this.code = code
  }
}

/** Every mock service call goes through this so latency + the dev error-simulation toggle behave consistently. */
export async function simulateNetwork<T>(action: () => T): Promise<T> {
  await delay()
  if (useDevStore.getState().simulateErrors) {
    throw new MockApiError('Simulated network error — try again.', 'SIMULATED_ERROR')
  }
  return action()
}
