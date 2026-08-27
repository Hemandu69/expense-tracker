import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('GET /api/v1/health', () => {
  it('returns healthy status and metadata', async () => {
    const res = await request(app).get('/api/v1/health')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe('healthy')
    expect(res.body.data.version).toBe('1.0.0')
  })
})