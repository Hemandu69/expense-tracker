import { Router } from 'express'
import { authController } from '../controllers/authController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'
import { createUserSchema, updateUserSchema } from '../validators/authValidator.js'

export const userRoutes = Router()

userRoutes.use(authenticate)
userRoutes.get('/', authController.listUsers)
userRoutes.post('/', requireRole('owner', 'manager'), validate(createUserSchema), authController.createUser)
userRoutes.patch('/:id', requireRole('owner', 'manager'), validate(updateUserSchema), authController.updateUser)