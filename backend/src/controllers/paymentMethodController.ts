import type { Request, Response, NextFunction } from 'express'
import { paymentMethodService } from '../services/paymentMethodService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const paymentMethodController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const items = await paymentMethodService.list(req.user.storeId)
      sendSuccess(res, items)
    } catch (error) {
      next(error)
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await paymentMethodService.create(req.user.storeId, req.body.name)
      sendSuccess(res, item, 201, undefined, 'Payment method created.')
    } catch (error) {
      next(error)
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const item = await paymentMethodService.update(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, item)
    } catch (error) {
      next(error)
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      await paymentMethodService.delete(req.user.storeId, req.params.id)
      sendSuccess(res, { success: true })
    } catch (error) {
      next(error)
    }
  },
}