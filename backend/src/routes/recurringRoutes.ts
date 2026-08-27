import { Router } from 'express'
import { recurringController } from '../controllers/recurringController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createRecurringSchema, updateRecurringSchema } from '../validators/recurringValidator.js'

export const recurringRoutes = Router()

recurringRoutes.use(authenticate)
recurringRoutes.get('/', recurringController.list)
recurringRoutes.post('/', validate(createRecurringSchema), recurringController.create)
recurringRoutes.post('/process', recurringController.process)
recurringRoutes.patch('/:id', validate(updateRecurringSchema), recurringController.update)
recurringRoutes.delete('/:id', recurringController.delete)