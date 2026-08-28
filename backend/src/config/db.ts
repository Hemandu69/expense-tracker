import mongoose from 'mongoose'
import { config } from './env.js'
import { configureDns } from './dns.js'

// Fail fast instead of relying on the MongoDB driver's 30s default: a bad host,
// blocked IP, or auth failure should be reported in seconds, not appear to hang.
const SERVER_SELECTION_TIMEOUT_MS = 8000
const CONNECT_TIMEOUT_MS = 10000
const MAX_CONNECT_ATTEMPTS = 3
const RETRY_DELAY_MS = 2000

function logConnectionError(error: any): void {
  if (config.nodeEnv === 'test') return

  if (error?.code === 'ECONNREFUSED' && error?.syscall === 'querySrv') {
    console.error('[MongoDB Error] SRV DNS resolution failed. Check network connectivity or specify DNS_SERVERS=8.8.8.8 in .env.')
  } else if (error?.name === 'MongoServerError' && error?.code === 18) {
    console.error('[MongoDB Error] Database authentication failed. Check credentials in MONGODB_URI.')
  } else if (error?.message?.includes('TLS') || error?.message?.includes('SSL')) {
    console.error('[MongoDB Error] TLS/SSL handshake failed. Check network or certificate configuration.')
  } else if (error?.name === 'MongooseServerSelectionError' || error?.name === 'MongoServerSelectionError') {
    console.error(
      '[MongoDB Error] Server selection timed out — could not reach any servers in the Atlas cluster. ' +
        'Most commonly this means the connecting IP is not on the Atlas cluster\'s Network Access list, ' +
        'or the cluster hostname/credentials are wrong. Check Atlas Network Access and MONGODB_URI.'
    )
  } else {
    console.error('[MongoDB Error] Database connection failed:', error?.message || error)
  }
}

export async function connectDB(uri = config.mongoUri): Promise<typeof mongoose> {
  configureDns()

  let lastError: any
  for (let attempt = 1; attempt <= MAX_CONNECT_ATTEMPTS; attempt++) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
        connectTimeoutMS: CONNECT_TIMEOUT_MS,
      })
      if (config.nodeEnv !== 'test') {
        console.log(`MongoDB connected successfully: ${conn.connection.host}`)
      }
      return conn
    } catch (error: any) {
      lastError = error
      if (config.nodeEnv !== 'test') {
        console.error(`[MongoDB] Connection attempt ${attempt}/${MAX_CONNECT_ATTEMPTS} failed.`)
      }
      logConnectionError(error)

      if (attempt < MAX_CONNECT_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
      }
    }
  }

  throw lastError
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect()
}