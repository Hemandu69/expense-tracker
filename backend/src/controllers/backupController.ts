import type { Request, Response, NextFunction } from 'express'
import { backupService } from '../services/backupService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const backupController = {
  async exportBackup(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const backupData = await backupService.exportBackup(req.user.storeId)
      sendSuccess(res, backupData, 200, undefined, 'Backup created successfully.')
    } catch (error) {
      next(error)
    }
  },

  async restoreBackup(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const result = await backupService.restoreBackup(req.user.storeId, req.user.userId, req.body)
      sendSuccess(res, result, 200, undefined, 'Store data restored.')
    } catch (error) {
      next(error)
    }
  },
}