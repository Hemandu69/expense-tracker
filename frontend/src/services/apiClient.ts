import { useAuthStore } from '@/store/authStore'
import type { ApiError } from '@/types'

// Strip any trailing slash(es) so a `VITE_API_URL` set with (or without) one always
// joins cleanly with endpoints below — e.g. both "https://api.example.com" and
// "https://api.example.com/" produce the same requests, never a double slash.
export function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, '')
}

const API_PREFIX = '/api/v1'

// VITE_API_URL is the backend ORIGIN only (e.g. "https://api.example.com"), never
// including the API namespace — this file is the single place that appends /api/v1,
// so every service always builds exactly one full path, never a duplicated prefix.
// A trailing /api/v1 left over from an older env value is tolerated (stripped, then
// re-appended once) rather than producing "/api/v1/api/v1/...".
// With no VITE_API_URL set (local dev), this resolves to the relative "/api/v1",
// which Vite's dev-server proxy forwards to the local backend.
export function resolveApiBaseUrl(rawUrl: string | undefined): string {
  const origin = normalizeBaseUrl(rawUrl || '')
  const withoutPrefix = origin.endsWith(API_PREFIX) ? origin.slice(0, -API_PREFIX.length) : origin
  return withoutPrefix + API_PREFIX
}

const BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_URL)

export class CustomApiError extends Error implements ApiError {
  code?: string
  fieldErrors?: Record<string, string>
  statusCode: number

  constructor(message: string, statusCode = 500, code = 'ERROR', fieldErrors?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  queryParams?: Record<string, any>
): Promise<T> {
  let url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`

  if (queryParams) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) params.append(key, value.join(','))
        } else {
          params.append(key, String(value))
        }
      }
    }
    const queryString = params.toString()
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString
    }
  }

  const token = useAuthStore.getState().token
  const headers = new Headers(options.headers || {})

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T
  }

  const contentType = response.headers.get('content-type')
  const isJson = contentType && contentType.includes('application/json')

  if (!response.ok) {
    if (response.status === 401) {
      // If unauthorized, clear user session unless on auth pages
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        useAuthStore.getState().clearUser()
      }
    }

    let errorData: any = {}
    try {
      if (isJson) {
        errorData = await response.json()
      } else {
        errorData = { message: await response.text() }
      }
    } catch {
      errorData = { message: response.statusText }
    }

    const message = errorData?.error?.message || errorData?.message || `Request failed with status ${response.status}`
    const code = errorData?.error?.code || 'HTTP_ERROR'
    const fieldErrors = errorData?.error?.fieldErrors

    throw new CustomApiError(message, response.status, code, fieldErrors)
  }

  if (isJson) {
    const data = await response.json()
    // If wrapped in standard API response envelope { success: true, data: ... }
    if (data && typeof data === 'object' && 'data' in data && 'success' in data) {
      return data.data as T
    }
    return data as T
  }

  return (await response.text()) as unknown as T
}

export const apiClient = {
  get<T>(endpoint: string, queryParams?: Record<string, any>): Promise<T> {
    return request<T>(endpoint, { method: 'GET' }, queryParams)
  },

  post<T>(endpoint: string, data?: any): Promise<T> {
    return request<T>(endpoint, {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  },

  patch<T>(endpoint: string, data?: any): Promise<T> {
    return request<T>(endpoint, {
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  },

  delete<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'DELETE' })
  },

  async download(endpoint: string, queryParams?: Record<string, any>, defaultFilename = 'download'): Promise<void> {
    let url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`

    if (queryParams) {
      const params = new URLSearchParams()
      for (const [key, value] of Object.entries(queryParams)) {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value))
        }
      }
      const qs = params.toString()
      if (qs) url += (url.includes('?') ? '&' : '?') + qs
    }

    const token = useAuthStore.getState().token
    const headers = new Headers()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    const response = await fetch(url, { method: 'GET', headers })
    if (!response.ok) {
      throw new CustomApiError('Export download failed', response.status)
    }

    const blob = await response.blob()
    const contentDisposition = response.headers.get('content-disposition')
    let filename = defaultFilename

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^";]+)"?/)
      if (match && match[1]) filename = match[1]
    }

    const downloadUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(downloadUrl)
  },
}