import type { Request, Response, NextFunction } from 'express'
import { categoryService } from '../services/categoryService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const categoryController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await categoryService.list(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await categoryService.create(req.user.storeId, req.body.name)
      sendSuccess(res, item, 201, undefined, 'Category created.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await categoryService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await categoryService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true })
    } catch (error) {
      next(error)
    }
  },
}