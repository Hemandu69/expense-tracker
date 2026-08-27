import { describe, expect, it } from 'vitest'
import { healthFromUsage } from './budgetService'

describe('healthFromUsage', () => {
  it('is healthy below the alert threshold', () => {
    expect(healthFromUsage(40, 80)).toBe('healthy')
  })

  it('is approaching once spending reaches the alert threshold', () => {
    expect(healthFromUsage(80, 80)).toBe('approaching')
    expect(healthFromUsage(95, 80)).toBe('approaching')
  })

  it('is exceeded at or above 100% regardless of threshold', () => {
    expect(healthFromUsage(100, 80)).toBe('exceeded')
    expect(healthFromUsage(140, 80)).toBe('exceeded')
  })
})
