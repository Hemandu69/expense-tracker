import mongoose from 'mongoose'
import { config } from './env.js'
import { configureDns } from './dns.js'

export async function connectDB(uri = config.mongoUri): Promise<typeof mongoose> {
  configureDns()

  try {
    const conn = await mongoose.connect(uri)
    if (config.nodeEnv !== 'test') {
      console.log(`MongoDB connected successfully: ${conn.connection.host}`)
    }
    return conn
  } catch (error: any) {
    if (config.nodeEnv !== 'test') {
      if (error?.code === 'ECONNREFUSED' && error?.syscall === 'querySrv') {
        console.error('[MongoDB Error] SRV DNS resolution failed. Check network connectivity or specify DNS_SERVERS=8.8.8.8 in .env.')
      } else if (error?.name === 'MongoServerError' && error?.code === 18) {
        console.error('[MongoDB Error] Database authentication failed. Check credentials in MONGODB_URI.')
      } else if (error?.message?.includes('TLS') || error?.message?.includes('SSL')) {
        console.error('[MongoDB Error] TLS/SSL handshake failed. Check network or certificate configuration.')
      } else {
        console.error('[MongoDB Error] Database connection failed:', error?.message || error)
      }
    }
    throw error
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect()
}