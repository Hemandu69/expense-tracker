import mongoose from 'mongoose'
import { config } from './env.js'

export async function connectDB(uri = config.mongoUri): Promise<typeof mongoose> {
  try {
    const conn = await mongoose.connect(uri)
    if (config.nodeEnv !== 'test') {
      console.log(`MongoDB connected successfully: ${conn.connection.host}`)
    }
    return conn
  } catch (error) {
    console.error('MongoDB connection error:', error)
    throw error
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect()
}