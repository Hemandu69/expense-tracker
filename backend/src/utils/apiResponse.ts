import type { Response } from 'express'

export interface ApiResponseData<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: {
    code: string
    message: string
    fieldErrors?: Record<string, string>
  }
  meta?: Record<string, any>
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200, meta?: Record<string, any>, message?: string): void {
  const payload: ApiResponseData<T> = {
    success: true,
    data,
    ...(message ? { message } : {}),
    ...(meta ? { meta } : {}),
  }
  res.status(statusCode).json(payload)
}