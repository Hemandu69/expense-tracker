import type { Request, Response, NextFunction } from 'express'
import { reportService } from '../services/reportService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const reportController = {
  async getReports(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const data = await reportService.getReportsData(req.user.storeId, req.query as any)
      sendSuccess(res, data)
    } catch (error) {
      next(error)
    }
  },
}