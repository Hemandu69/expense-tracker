import { Router } from 'express'
import { expenseController } from '../controllers/expenseController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createExpenseSchema, updateExpenseSchema, expenseQuerySchema } from '../validators/expenseValidator.js'

export const expenseRoutes = Router()

expenseRoutes.use(authenticate)
expenseRoutes.get('/', validate(expenseQuerySchema), expenseController.list)
expenseRoutes.post('/', validate(createExpenseSchema), expenseController.create)
expenseRoutes.get('/:id', expenseController.getById)
expenseRoutes.patch('/:id', validate(updateExpenseSchema), expenseController.update)
expenseRoutes.delete('/:id', expenseController.delete)