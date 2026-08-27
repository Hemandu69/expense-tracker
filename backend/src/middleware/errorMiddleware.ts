import type { Request, Response, NextFunction } from 'express'
import { ApiError } from '../utils/apiError.js'
import { config } from '../config/env.js'

export function errorHandler(err: Error | ApiError, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.fieldErrors ? { fieldErrors: err.fieldErrors } : {}),
      },
    })
    return
  }

  // Handle Mongoose duplicate key error
  if ((err as any).code === 11000) {
    const fields = Object.keys((err as any).keyPattern || {})
    res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_KEY',
        message: `A record with that ${fields.join(', ')} already exists.`,
      },
    })
    return
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const mongooseErr = err as any
    const fieldErrors: Record<string, string> = {}
    for (const key of Object.keys(mongooseErr.errors)) {
      fieldErrors[key] = mongooseErr.errors[key].message
    }
    res.status(422).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        fieldErrors,
      },
    })
    return
  }

  if (config.nodeEnv !== 'test') {
    console.error('Unhandled server error:', err)
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: config.nodeEnv === 'production' ? 'An unexpected server error occurred.' : err.message,
    },
  })
}