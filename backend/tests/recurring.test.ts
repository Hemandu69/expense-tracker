import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Recurring Expenses & Idempotent Schedule Generation', () => {
  let token: string
  let categoryId: string
  let paymentMethodId: string

  beforeEach(async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Recurring Test Store',
        name: 'Owner',
        email: 'recurring@teststore.com',
        password: 'password123',
      })
    token = regRes.body.data.token

    const catRes = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${token}`)
    categoryId = catRes.body.data[0].id

    const pmRes = await request(app).get('/api/v1/payment-methods').set('Authorization', `Bearer ${token}`)
    paymentMethodId = pmRes.body.data[0].id
  })

  it('creates recurring expense and generates occurrences up to target date without duplicates', async () => {
    // Create monthly recurring expense starting 2026-06-01
    const createRes = await request(app)
      .post('/api/v1/recurring-expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 5000,
        categoryId,
        paymentMethodId,
        description: 'Monthly Store Rent',
        frequency: 'monthly',
        startDate: '2026-06-01',
      })
    expect(createRes.status).toBe(201)

    // Trigger process up to 2026-08-20
    const procRes = await request(app)
      .post('/api/v1/recurring-expenses/process?targetDate=2026-08-20')
      .set('Authorization', `Bearer ${token}`)
    expect(procRes.status).toBe(200)

    // Check generated expenses
    const expRes = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${token}`)
    const rentExpenses = expRes.body.data.filter((e: any) => e.description === 'Monthly Store Rent')
    // Should have 2026-06-01, 2026-07-01, 2026-08-01 = 3 occurrences
    expect(rentExpenses.length).toBe(3)

    // Second execution (Idempotency test): must NOT generate duplicates
    const procRes2 = await request(app)
      .post('/api/v1/recurring-expenses/process?targetDate=2026-08-20')
      .set('Authorization', `Bearer ${token}`)
    expect(procRes2.body.data.totalGenerated).toBe(0)

    const expResAfter = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${token}`)
    const rentExpensesAfter = expResAfter.body.data.filter((e: any) => e.description === 'Monthly Store Rent')
    expect(rentExpensesAfter.length).toBe(3)
  })
})