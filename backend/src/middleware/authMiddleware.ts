import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { ApiError } from '../utils/apiError.js'
import { User, type UserRole } from '../models/User.js'

export interface AuthContext {
  userId: string
  storeId: string
  role: UserRole
  email: string
  name: string
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthContext
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(ApiError.unauthorized('Authentication token required'))
    return
  }

  const token = authHeader.split(' ')[1]
  try {
    const payload = jwt.verify(token, config.jwtSecret) as any
    if (!payload.userId || !payload.storeId) {
      next(ApiError.unauthorized('Invalid authentication token'))
      return
    }

    const user = await User.findById(payload.userId)
    if (!user || !user.isActive) {
      next(ApiError.unauthorized('User account is inactive or no longer exists'))
      return
    }

    req.user = {
      userId: user._id.toString(),
      storeId: user.storeId.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
    }
    next()
  } catch {
    next(ApiError.unauthorized('Invalid or expired authentication token'))
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized())
      return
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(ApiError.forbidden('Insufficient permissions for this operation'))
      return
    }
    next()
  }
}