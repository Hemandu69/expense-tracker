import type { Request, Response, NextFunction } from 'express'
import { budgetService } from '../services/budgetService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const budgetController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await budgetService.list(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async listWithUsage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const anchor = req.query.anchor as string | undefined
      const items = await budgetService.listWithUsage(req.user.storeId, anchor)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await budgetService.getById(req.user.storeId, req.params.id)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await budgetService.create(req.user.storeId, req.body)
      sendSuccess(res, item, 201, undefined, 'Budget limit set.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await budgetService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await budgetService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true })
    } catch (error) {
      next(error)
    }
  },
}