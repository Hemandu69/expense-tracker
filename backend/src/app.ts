import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { config } from './config/env.js'
import { apiRouter } from './routes/apiRouter.js'
import { errorHandler } from './middleware/errorMiddleware.js'
import { ApiError } from './utils/apiError.js'

export const app = express()

// Security & Middleware
app.use(helmet())
app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin,
    credentials: true,
  })
)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'))
}

// API Routes
app.use('/api/v1', apiRouter)

// 404 Route Handler
app.use((req, res, next) => {
  next(ApiError.notFound(`Cannot ${req.method} ${req.originalUrl}`))
})

// Centralized Error Handling Middleware
app.use(errorHandler)