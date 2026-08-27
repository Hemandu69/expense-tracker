import { Router } from 'express'
import { dashboardController } from '../controllers/dashboardController.js'
import { authenticate } from '../middleware/authMiddleware.js'

export const dashboardRoutes = Router()

dashboardRoutes.use(authenticate)
dashboardRoutes.get('/summary', dashboardController.getSummary)