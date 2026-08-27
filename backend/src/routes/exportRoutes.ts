import { Router } from 'express'
import { exportController } from '../controllers/exportController.js'
import { authenticate } from '../middleware/authMiddleware.js'

export const exportRoutes = Router()

export const exportDirectRoutes = Router()

exportRoutes.use(authenticate)
exportRoutes.get('/csv', exportController.exportCsv)
exportRoutes.get('/xlsx', exportController.exportXlsx)
exportRoutes.get('/pdf', exportController.exportPdf)