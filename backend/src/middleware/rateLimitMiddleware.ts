import type { Request, Response, NextFunction } from 'express'
import { ApiError } from '../utils/apiError.js'
import { config } from '../config/env.js'

interface RateLimitStore {
  count: number
  resetTime: number
}

const clientStores = new Map<string, RateLimitStore>()

// Periodic cleanup of stale IP records every 5 minutes
if (config.nodeEnv !== 'test') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, store] of clientStores.entries()) {
      if (now > store.resetTime) {
        clientStores.delete(key)
      }
    }
  }, 5 * 60 * 1000).unref()
}

export function createRateLimiter(options: { windowMs: number; max: number; message: string; keyPrefix?: string }) {
  const { windowMs, max, message, keyPrefix = 'rl' } = options

  return (req: Request, res: Response, next: NextFunction): void => {
    if (config.nodeEnv === 'test') {
      next()
      return
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown-ip'
    const key = `${keyPrefix}:${ip}`
    const now = Date.now()

    let record = clientStores.get(key)
    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs }
      clientStores.set(key, record)
    } else {
      record.count += 1
    }

    const remaining = Math.max(0, max - record.count)
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000)

    res.setHeader('X-RateLimit-Limit', max)
    res.setHeader('X-RateLimit-Remaining', remaining)
    res.setHeader('X-RateLimit-Reset', resetSeconds)

    if (record.count > max) {
      res.setHeader('Retry-After', resetSeconds)
      next(new ApiError(429, 'TOO_MANY_REQUESTS', message))
      return
    }

    next()
  }
}

export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  message: 'Too many authentication attempts. Please try again in 1 minute.',
  keyPrefix: 'auth',
})

export const exportRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: 'Too many export requests generated. Please wait a moment before downloading again.',
  keyPrefix: 'export',
})