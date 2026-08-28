import { describe, expect, it } from 'vitest'
import { normalizeBaseUrl, resolveApiBaseUrl } from './apiClient'

describe('normalizeBaseUrl', () => {
  it('leaves a URL with no trailing slash unchanged', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com')).toBe('https://expense-tracker-qra7.onrender.com')
  })

  it('strips a single trailing slash', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com/')).toBe('https://expense-tracker-qra7.onrender.com')
  })

  it('strips multiple trailing slashes', () => {
    expect(normalizeBaseUrl('https://expense-tracker-qra7.onrender.com///')).toBe('https://expense-tracker-qra7.onrender.com')
  })

  it('leaves the relative dev fallback unchanged', () => {
    expect(normalizeBaseUrl('/api/v1')).toBe('/api/v1')
  })
})

describe('resolveApiBaseUrl', () => {
  it('appends /api/v1 to a bare origin', () => {
    expect(resolveApiBaseUrl('https://expense-tracker-qra7.onrender.com')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('appends /api/v1 to an origin with a trailing slash', () => {
    expect(resolveApiBaseUrl('https://expense-tracker-qra7.onrender.com/')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('does not duplicate /api/v1 when the env value already includes it', () => {
    expect(resolveApiBaseUrl('https://expense-tracker-qra7.onrender.com/api/v1')).toBe(
      'https://expense-tracker-qra7.onrender.com/api/v1',
    )
  })

  it('falls back to the relative dev-proxy path when unset', () => {
    expect(resolveApiBaseUrl(undefined)).toBe('/api/v1')
    expect(resolveApiBaseUrl('')).toBe('/api/v1')
  })
})
