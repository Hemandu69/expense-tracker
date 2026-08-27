import type { Request, Response, NextFunction } from 'express'
import type { AnyZodObject } from 'zod'
import { ZodError } from 'zod'
import { ApiError } from '../utils/apiError.js'

export function validate(schema: AnyZodObject) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })
      req.body = parsed.body ?? req.body
      req.query = parsed.query ?? req.query
      req.params = parsed.params ?? req.params
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors: Record<string, string> = {}
        for (const issue of error.issues) {
          const path = issue.path.slice(1).join('.') || issue.path.join('.')
          fieldErrors[path] = issue.message
        }
        next(ApiError.unprocessable('Validation error', fieldErrors))
        return
      }
      next(error)
    }
  }
}