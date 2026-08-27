import { Router } from 'express'
import { revenueController } from '../controllers/revenueController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createRevenueSchema, updateRevenueSchema } from '../validators/revenueValidator.js'

export const revenueRoutes = Router()

revenueRoutes.use(authenticate)
revenueRoutes.get('/', revenueController.list)
revenueRoutes.post('/', validate(createRevenueSchema), revenueController.create)
revenueRoutes.get('/:id', revenueController.getById)
revenueRoutes.patch('/:id', validate(updateRevenueSchema), revenueController.update)
revenueRoutes.delete('/:id', revenueController.delete)