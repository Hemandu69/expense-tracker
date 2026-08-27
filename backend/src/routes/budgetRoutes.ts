import { Router } from 'express'
import { budgetController } from '../controllers/budgetController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createBudgetSchema, updateBudgetSchema } from '../validators/budgetValidator.js'

export const budgetRoutes = Router()

budgetRoutes.use(authenticate)
budgetRoutes.get('/', budgetController.list)
budgetRoutes.get('/with-usage', budgetController.listWithUsage)
budgetRoutes.post('/', validate(createBudgetSchema), budgetController.create)
budgetRoutes.patch('/:id', validate(updateBudgetSchema), budgetController.update)
budgetRoutes.delete('/:id', budgetController.delete)