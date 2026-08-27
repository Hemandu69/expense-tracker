import type { Request, Response, NextFunction } from 'express'
import { reportService } from '../services/reportService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const dashboardController = {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const period = (req.query.period as string) || 'this_month'
      const anchor = req.query.anchor as string | undefined
      const summary = await reportService.getDashboardSummary(req.user.storeId, period, anchor)
      sendSuccess(res, summary)
    } catch (error) {
      next(error)
    }
  },
}