import { Router } from 'express'
import { inventoryController } from '../controllers/inventoryController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createInventorySchema, updateInventorySchema } from '../validators/inventoryValidator.js'

export const inventoryRoutes = Router()

inventoryRoutes.use(authenticate)
inventoryRoutes.get('/', inventoryController.list)
inventoryRoutes.get('/:id', inventoryController.getById)
inventoryRoutes.post('/', validate(createInventorySchema), inventoryController.create)
inventoryRoutes.patch('/:id', validate(updateInventorySchema), inventoryController.update)
inventoryRoutes.delete('/:id', inventoryController.delete)