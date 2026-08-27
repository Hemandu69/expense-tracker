import { Router } from 'express'
import { backupController } from '../controllers/backupController.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'
import { exportRateLimiter } from '../middleware/rateLimitMiddleware.js'
import { validate } from '../middleware/validateMiddleware.js'
import { restoreBackupSchema } from '../validators/backupValidator.js'

export const backupRoutes = Router()

backupRoutes.use(authenticate)
backupRoutes.get('/export', requireRole('owner'), exportRateLimiter, backupController.exportBackup)
backupRoutes.post('/restore', requireRole('owner'), exportRateLimiter, validate(restoreBackupSchema), backupController.restoreBackup)