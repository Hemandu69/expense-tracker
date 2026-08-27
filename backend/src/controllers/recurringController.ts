import type { Request, Response, NextFunction } from 'express'
import { recurringService } from '../services/recurringService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const recurringController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await recurringService.list(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await recurringService.create(req.user.storeId, req.user.userId, req.body)
      sendSuccess(res, item, 201, undefined, 'Recurring expense configured.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await recurringService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await recurringService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true })
    } catch (error) {
      next(error)
    }
  },

  async process(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const targetDate = req.query.targetDate as string | undefined
      const result = await recurringService.processAll(req.user.storeId, targetDate)
      sendSuccess(res, result, 200, undefined, `Processed ${result.recurringProcessed} recurring rules. Generated ${result.totalGenerated} records.`)
    } catch (error) {
      next(error)
    }
  },
}