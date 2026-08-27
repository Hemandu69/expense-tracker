import { Router } from 'express'
import { reportController } from '../controllers/reportController.js'
import { authenticate } from '../middleware/authMiddleware.js'

export const reportRoutes = Router()

reportRoutes.use(authenticate)
reportRoutes.get('/', reportController.getReports)