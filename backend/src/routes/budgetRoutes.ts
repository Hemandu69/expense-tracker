import { Router } from 'express'
import { budgetController } from '../controllers/budgetController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'
import { createBudgetSchema, updateBudgetSchema } from '../validators/budgetValidator.js'

export const budgetRoutes = Router()

budgetRoutes.use(authenticate)
budgetRoutes.get('/', budgetController.list)
budgetRoutes.get('/with-usage', budgetController.listWithUsage)
budgetRoutes.get('/:id', budgetController.getById)
budgetRoutes.post('/', requireRole('owner', 'manager'), validate(createBudgetSchema), budgetController.create)
budgetRoutes.patch('/:id', requireRole('owner', 'manager'), validate(updateBudgetSchema), budgetController.update)
budgetRoutes.delete('/:id', requireRole('owner', 'manager'), budgetController.delete)