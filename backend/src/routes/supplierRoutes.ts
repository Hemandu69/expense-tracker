import { Router } from 'express'
import { supplierController } from '../controllers/supplierController.js'
import { validate } from '../middleware/validateMiddleware.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { createSupplierSchema, updateSupplierSchema } from '../validators/supplierValidator.js'

export const supplierRoutes = Router()

supplierRoutes.use(authenticate)
supplierRoutes.get('/', supplierController.list)
supplierRoutes.get('/with-spend', supplierController.listWithSpend)
supplierRoutes.post('/', validate(createSupplierSchema), supplierController.create)
supplierRoutes.patch('/:id', validate(updateSupplierSchema), supplierController.update)
supplierRoutes.delete('/:id', supplierController.delete)