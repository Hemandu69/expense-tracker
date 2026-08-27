import type { Request, Response, NextFunction } from 'express'
import { supplierService } from '../services/supplierService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const supplierController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await supplierService.list(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async listWithSpend(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await supplierService.listWithSpend(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await supplierService.create(req.user.storeId, req.body)
      sendSuccess(res, item, 201, undefined, 'Supplier added.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await supplierService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await supplierService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true })
    } catch (error) {
      next(error)
    }
  },
}