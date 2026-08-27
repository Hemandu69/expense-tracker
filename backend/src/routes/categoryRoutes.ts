import { Router } from 'express'
import { categoryController } from '../controllers/categoryController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator.js'

export const categoryRoutes = Router()

categoryRoutes.use(authenticate)
categoryRoutes.get('/', categoryController.list)
categoryRoutes.post('/', validate(createCategorySchema), categoryController.create)
categoryRoutes.patch('/:id', validate(updateCategorySchema), categoryController.update)
categoryRoutes.delete('/:id', categoryController.delete)