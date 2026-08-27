import { Router } from 'express'
import { authController } from '../controllers/authController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js'
import { registerSchema, loginSchema } from '../validators/authValidator.js'

export const authRoutes = Router()

authRoutes.post('/register', authRateLimiter, validate(registerSchema), authController.register)
authRoutes.post('/login', authRateLimiter, validate(loginSchema), authController.login)
authRoutes.get('/me', authenticate, authController.getMe)