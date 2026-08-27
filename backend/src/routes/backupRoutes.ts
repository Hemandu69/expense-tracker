import { Router } from 'express'
import { backupController } from '../controllers/backupController.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'

export const backupRoutes = Router()

backupRoutes.use(authenticate)
backupRoutes.get('/export', requireRole('owner'), backupController.exportBackup)
backupRoutes.post('/restore', requireRole('owner'), backupController.restoreBackup)