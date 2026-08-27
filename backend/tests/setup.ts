import { MongoMemoryReplSet, MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { beforeAll, afterAll, beforeEach } from 'vitest'

let mongod: MongoMemoryReplSet | MongoMemoryServer

beforeAll(async () => {
  try {
    mongod = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  } catch {
    mongod = await MongoMemoryServer.create()
  }
  const uri = mongod.getUri()
  await mongoose.connect(uri)
})

afterAll(async () => {
  await mongoose.disconnect()
  if (mongod) {
    await mongod.stop()
  }
})

beforeEach(async () => {
  const collections = mongoose.connection.collections
  for (const key in collections) {
    const collection = collections[key]
    await collection.deleteMany({})
  }
})