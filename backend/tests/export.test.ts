import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Server-Side Exports (CSV, XLSX, PDF)', () => {
  let token: string
  let categoryId: string
  let paymentMethodId: string

  beforeEach(async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Export Test Store',
        name: 'Owner',
        email: 'export@teststore.com',
        password: 'password123',
      })
    token = regRes.body.data.token

    const catRes = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${token}`)
    categoryId = catRes.body.data[0].id

    const pmRes = await request(app).get('/api/v1/payment-methods').set('Authorization', `Bearer ${token}`)
    paymentMethodId = pmRes.body.data[0].id

    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-10', amount: 1500, categoryId, paymentMethodId, description: 'Office Chair' })

    await request(app)
      .post('/api/v1/revenue')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-10', amount: 5000, source: 'Sales', description: 'Counter Cash Sales' })
  })

  it('exports valid CSV format', async () => {
    const res = await request(app).get('/api/v1/exports/csv').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/csv')
    expect(res.text).toContain('Office Chair')
    expect(res.text).toContain('1500.00')
    expect(res.text).toContain('Total Expenses')
  })

  it('exports valid XLSX binary format', async () => {
    const res = await request(app).get('/api/v1/exports/xlsx').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('spreadsheetml.sheet')
    expect(res.body).toBeDefined()
  })

  it('exports valid PDF binary format', async () => {
    const res = await request(app).get('/api/v1/exports/pdf').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toBe('application/pdf')
    expect(res.body).toBeDefined()
  })
})