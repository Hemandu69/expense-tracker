import type { Request, Response, NextFunction } from 'express'
import { expenseService } from '../services/expenseService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const expenseController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const result = await expenseService.list(req.user.storeId, req.query as any)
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
      const item = await expenseService.getById(req.user.storeId, req.params.id)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await expenseService.create(req.user.storeId, req.user.userId, req.body)
      sendSuccess(res, item, 201, undefined, 'Expense added successfully.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await expenseService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item, 200, undefined, 'Expense updated successfully.')
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await expenseService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true }, 200, undefined, 'Expense deleted successfully.')
    } catch (error) {
      next(error)
    }
  },
}