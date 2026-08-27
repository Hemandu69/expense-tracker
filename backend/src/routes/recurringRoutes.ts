import { Router } from 'express'
import { recurringController } from '../controllers/recurringController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'
import { createRecurringSchema, updateRecurringSchema } from '../validators/recurringValidator.js'

export const recurringRoutes = Router()

recurringRoutes.use(authenticate)
recurringRoutes.get('/', recurringController.list)
recurringRoutes.post('/process', requireRole('owner', 'manager'), recurringController.process)
recurringRoutes.post('/process-due', requireRole('owner', 'manager'), recurringController.process)
recurringRoutes.post('/', requireRole('owner', 'manager'), validate(createRecurringSchema), recurringController.create)
recurringRoutes.patch('/:id', requireRole('owner', 'manager'), validate(updateRecurringSchema), recurringController.update)
recurringRoutes.delete('/:id', requireRole('owner', 'manager'), recurringController.delete)