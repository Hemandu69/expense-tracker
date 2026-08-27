import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Authentication & Store Registration', () => {
  it('registers store, creates owner user, seeds default categories and payment methods', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Shree Ganesh Mart',
        name: 'Ramesh Patel',
        email: 'ramesh@example.com',
        password: 'password123',
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.token).toBeDefined()
    expect(res.body.data.store.name).toBe('Shree Ganesh Mart')
    expect(res.body.data.user.role).toBe('owner')

    // Verify categories were seeded
    const token = res.body.data.token
    const catRes = await request(app)
      .get('/api/v1/categories')
      .set('Authorization', `Bearer ${token}`)
    expect(catRes.status).toBe(200)
    expect(catRes.body.data.length).toBeGreaterThanOrEqual(10)

    // Verify payment methods were seeded
    const pmRes = await request(app)
      .get('/api/v1/payment-methods')
      .set('Authorization', `Bearer ${token}`)
    expect(pmRes.status).toBe(200)
    expect(pmRes.body.data.some((p: any) => p.name === 'UPI')).toBe(true)
  })

  it('rejects registration with duplicate email', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Store 1',
        name: 'User 1',
        email: 'duplicate@example.com',
        password: 'password123',
      })

    const res2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Store 2',
        name: 'User 2',
        email: 'duplicate@example.com',
        password: 'password456',
      })

    expect(res2.status).toBe(409)
    expect(res2.body.success).toBe(false)
  })

  it('authenticates user with valid credentials and rejects invalid credentials', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Store A',
        name: 'Alice',
        email: 'alice@store.com',
        password: 'secretPassword',
      })

    const loginOk = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alice@store.com', password: 'secretPassword' })
    expect(loginOk.status).toBe(200)
    expect(loginOk.body.data.token).toBeDefined()

    const loginBad = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alice@store.com', password: 'wrongPassword' })
    expect(loginBad.status).toBe(401)
  })
})