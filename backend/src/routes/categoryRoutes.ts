import { Router } from 'express'
import { categoryController } from '../controllers/categoryController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator.js'

export const categoryRoutes = Router()

categoryRoutes.use(authenticate)
categoryRoutes.get('/', categoryController.list)
categoryRoutes.post('/', requireRole('owner', 'manager'), validate(createCategorySchema), categoryController.create)
categoryRoutes.patch('/:id', requireRole('owner', 'manager'), validate(updateCategorySchema), categoryController.update)
categoryRoutes.delete('/:id', requireRole('owner', 'manager'), categoryController.delete)