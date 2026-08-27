import { Router } from 'express'
import { healthRoutes } from './healthRoutes.js'
import { authRoutes } from './authRoutes.js'
import { userRoutes } from './userRoutes.js'
import { expenseRoutes } from './expenseRoutes.js'
import { revenueRoutes } from './revenueRoutes.js'
import { categoryRoutes } from './categoryRoutes.js'
import { paymentMethodRoutes } from './paymentMethodRoutes.js'
import { supplierRoutes } from './supplierRoutes.js'
import { budgetRoutes } from './budgetRoutes.js'
import { recurringRoutes } from './recurringRoutes.js'
import { inventoryRoutes } from './inventoryRoutes.js'
import { dashboardRoutes } from './dashboardRoutes.js'
import { reportRoutes } from './reportRoutes.js'
import { exportRoutes } from './exportRoutes.js'
import { backupRoutes } from './backupRoutes.js'

export const apiRouter = Router()

apiRouter.use('/health', healthRoutes)
apiRouter.use('/auth', authRoutes)
apiRouter.use('/users', userRoutes)
apiRouter.use('/expenses', expenseRoutes)
apiRouter.use('/revenue', revenueRoutes)
apiRouter.use('/categories', categoryRoutes)
apiRouter.use('/payment-methods', paymentMethodRoutes)
apiRouter.use('/suppliers', supplierRoutes)
apiRouter.use('/budgets', budgetRoutes)
apiRouter.use('/recurring-expenses', recurringRoutes)
apiRouter.use('/inventory', inventoryRoutes)
apiRouter.use('/dashboard', dashboardRoutes)
apiRouter.use('/reports', reportRoutes)
apiRouter.use('/exports', exportRoutes)
apiRouter.use('/backup', backupRoutes)