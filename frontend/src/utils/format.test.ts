import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDate, formatNumber } from './format'

describe('formatCurrency', () => {
  it('formats whole rupee amounts without decimals', () => {
    expect(formatCurrency(1250)).toBe('₹1,250')
  })

  it('formats fractional amounts with two decimals', () => {
    expect(formatCurrency(1250.5)).toBe('₹1,250.50')
  })

  it('formats USD when requested', () => {
    expect(formatCurrency(1250, { currency: 'USD', locale: 'en-US' })).toBe('$1,250')
  })
})

describe('formatNumber', () => {
  it('applies Indian digit grouping by default', () => {
    expect(formatNumber(125000)).toBe('1,25,000')
  })
})

describe('formatDate', () => {
  it('formats an ISO date using the default pattern', () => {
    expect(formatDate('2026-08-27')).toBe('27 Aug 2026')
  })

  it('respects a custom date format', () => {
    expect(formatDate('2026-08-27', { dateFormat: 'yyyy-MM-dd' })).toBe('2026-08-27')
  })
})
