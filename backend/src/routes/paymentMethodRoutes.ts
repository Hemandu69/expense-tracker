import { Router } from 'express'
import { paymentMethodController } from '../controllers/paymentMethodController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createPaymentMethodSchema, updatePaymentMethodSchema } from '../validators/paymentMethodValidator.js'

export const paymentMethodRoutes = Router()

paymentMethodRoutes.use(authenticate)
paymentMethodRoutes.get('/', paymentMethodController.list)
paymentMethodRoutes.post('/', validate(createPaymentMethodSchema), paymentMethodController.create)
paymentMethodRoutes.patch('/:id', validate(updatePaymentMethodSchema), paymentMethodController.update)
paymentMethodRoutes.delete('/:id', paymentMethodController.delete)