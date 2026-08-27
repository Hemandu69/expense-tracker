import { describe, expect, it } from 'vitest'
import { normalizeBaseUrl } from './apiClient'

describe('normalizeBaseUrl', () => {
  it('leaves a URL with no trailing slash unchanged', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com/api/v1')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('strips a single trailing slash', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com/api/v1/')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('strips multiple trailing slashes', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com/api/v1///')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('leaves the relative dev fallback unchanged', () => {
    expect(normalizeBaseUrl('/api/v1')).toBe('/api/v1')
  })
})
