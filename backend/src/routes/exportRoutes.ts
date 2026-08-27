import { Router } from 'express'
import { exportController } from '../controllers/exportController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { exportRateLimiter } from '../middleware/rateLimitMiddleware.js'

export const exportRoutes = Router()

exportRoutes.use(authenticate)
exportRoutes.use(exportRateLimiter)
exportRoutes.get('/csv', exportController.exportCsv)
exportRoutes.get('/xlsx', exportController.exportXlsx)
exportRoutes.get('/pdf', exportController.exportPdf)