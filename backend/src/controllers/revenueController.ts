import type { Request, Response, NextFunction } from 'express'
import { revenueService } from '../services/revenueService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const revenueController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const result = await revenueService.list(req.user.storeId, req.query as any)
      sendSuccess(res, result.items, 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      })
    } catch (error) {
      next(error)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await revenueService.getById(req.user.storeId, req.params.id)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await revenueService.create(req.user.storeId, req.user.userId, req.body)
      sendSuccess(res, item, 201, undefined, 'Revenue entry recorded.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await revenueService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item, 200, undefined, 'Revenue updated.')
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await revenueService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true }, 200, undefined, 'Revenue entry deleted.')
    } catch (error) {
      next(error)
    }
  },
}