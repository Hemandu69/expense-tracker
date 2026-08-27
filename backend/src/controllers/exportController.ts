import type { Request, Response, NextFunction } from 'express'
import { exportService } from '../services/exportService.js'
import { Store } from '../models/Store.js'
import { ApiError } from '../utils/apiError.js'

export const exportController = {
  async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const store = await Store.findById(req.user.storeId)
      const csvString = await exportService.generateCsv(req.user.storeId, req.query as any, store?.name || 'Retail Store')
      const filename = `expenses-export-${new Date().toISOString().split('T')[0]}.csv`
      res.setHeader('Content-Type', 'text/csv; charset=utf-8')
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      res.status(200).send(csvString)
    } catch (error) {
      next(error)
    }
  },

  async exportXlsx(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const store = await Store.findById(req.user.storeId)
      const buffer = await exportService.generateXlsx(req.user.storeId, req.query as any, store?.name || 'Retail Store')
      const filename = `expenses-report-${new Date().toISOString().split('T')[0]}.xlsx`
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      res.status(200).send(buffer)
    } catch (error) {
      next(error)
    }
  },

  async exportPdf(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw ApiError.unauthorized()
      const store = await Store.findById(req.user.storeId)
      const buffer = await exportService.generatePdf(req.user.storeId, req.query as any, store?.name || 'Retail Store')
      const filename = `expenses-statement-${new Date().toISOString().split('T')[0]}.pdf`
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      res.status(200).send(buffer)
    } catch (error) {
      next(error)
    }
  },
}