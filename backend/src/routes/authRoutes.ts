import { Router } from 'express'
import { authController } from '../controllers/authController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { registerSchema, loginSchema } from '../validators/authValidator.js'

export const authRoutes = Router()

authRoutes.post('/register', validate(registerSchema), authController.register)
authRoutes.post('/login', validate(loginSchema), authController.login)
authRoutes.get('/me', authenticate, authController.getMe)