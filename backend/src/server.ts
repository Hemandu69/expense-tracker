import { app } from './app.js'
import { config } from './config/env.js'
import { connectDB } from './config/db.js'
import { recurringService } from './services/recurringService.js'

async function startServer() {
  try {
    await connectDB()

    const server = app.listen(config.port, () => {
      console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`)
      console.log(`Health check at http://localhost:${config.port}/api/v1/health`)
    })

    // Process recurring expenses every 6 hours
    const SIX_HOURS = 6 * 60 * 60 * 1000
    const recurringInterval = setInterval(async () => {
      try {
        const result = await recurringService.processAll()
        if (result.totalGenerated > 0) {
          console.log(`[Recurring Processor] Auto-generated ${result.totalGenerated} records.`)
        }
      } catch (err) {
        console.error('[Recurring Processor Error]', err)
      }
    }, SIX_HOURS)

    // Run initial recurring processor check on startup
    recurringService.processAll().catch(() => {})

    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}. Shutting down gracefully...`)
      clearInterval(recurringInterval)
      server.close(() => {
        console.log('HTTP server closed.')
        process.exit(0)
      })
    }

    process.on('SIGTERM', () => shutdown('SIGTERM'))
    process.on('SIGINT', () => shutdown('SIGINT'))
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()