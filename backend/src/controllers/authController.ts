import type { Request, Response, NextFunction } from 'express'
import { authService } from '../services/authService.js'
import { sendSuccess } from '../utils/apiResponse.js'
import { ApiError } from '../utils/apiError.js'

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body)
      sendSuccess(res, result, 201, undefined, 'Store account created successfully.')
    } catch (error) {
      next(error)
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body)
      sendSuccess(res, result, 200, undefined, 'Logged in successfully.')
    } catch (error) {
      next(error)
    }
  },

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const result = await authService.getMe(req.user.userId)
      sendSuccess(res, result)
    } catch (error) {
      next(error)
    }
  },

  async listUsers(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const users = await authService.listUsers(req.user.storeId)
      sendSuccess(res, users)
    } catch (error) {
      next(error)
    }
  },

  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const user = await authService.createUser(req.user.storeId, req.body)
      sendSuccess(res, user, 201, undefined, 'User created successfully.')
    } catch (error) {
      next(error)
    }
  },

  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const user = await authService.updateUser(req.user.storeId, req.params.id, req.body)
      sendSuccess(res, user, 200, undefined, 'User updated successfully.')
    } catch (error) {
      next(error)
    }
  },
}