import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Tenant & Store-Level Data Isolation Security Test', () => {
  it('prevents cross-tenant access to expenses, categories, revenue, and reports', async () => {
    // 1. Create Store A
    const storeARes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Store A - Retail',
        name: 'Owner A',
        email: 'ownerA@storeA.com',
        password: 'password123',
      })
    const tokenA = storeARes.body.data.token

    // 2. Create Store B
    const storeBRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Store B - Retail',
        name: 'Owner B',
        email: 'ownerB@storeB.com',
        password: 'password123',
      })
    const tokenB = storeBRes.body.data.token

    // Get categories for Store A
    const catARes = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${tokenA}`)
    const categoryAId = catARes.body.data[0].id

    // Get payment methods for Store A
    const pmARes = await request(app).get('/api/v1/payment-methods').set('Authorization', `Bearer ${tokenA}`)
    const paymentMethodAId = pmARes.body.data[0].id

    // Store A creates an expense
    const createExpARes = await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: '2026-08-20',
        amount: 2500,
        categoryId: categoryAId,
        paymentMethodId: paymentMethodAId,
        description: 'Store A Private Expense',
      })
    expect(createExpARes.status).toBe(201)
    const expenseAId = createExpARes.body.data.id

    // Store A creates revenue
    await request(app)
      .post('/api/v1/revenue')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: '2026-08-20',
        amount: 10000,
        source: 'Counter Sales',
        description: 'Daily counter revenue',
      })

    // Store B tries to retrieve Store A expense by ID -> MUST return 404 (Not Found in Store B)
    const accessByB = await request(app)
      .get(`/api/v1/expenses/${expenseAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
    expect(accessByB.status).toBe(404)

    // Store B lists expenses -> MUST return 0 items
    const listB = await request(app)
      .get('/api/v1/expenses')
      .set('Authorization', `Bearer ${tokenB}`)
    expect(listB.status).toBe(200)
    expect(listB.body.data.length).toBe(0)

    // Store B tries to update Store A expense -> MUST return 404
    const updateByB = await request(app)
      .patch(`/api/v1/expenses/${expenseAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ description: 'Hacked description' })
    expect(updateByB.status).toBe(404)

    // Store B tries to delete Store A expense -> MUST return 404
    const deleteByB = await request(app)
      .delete(`/api/v1/expenses/${expenseAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
    expect(deleteByB.status).toBe(404)

    // Store B dashboard summary must show 0 for Store B
    const dashB = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${tokenB}`)
    expect(dashB.status).toBe(200)
    expect(dashB.body.data.totalExpenses).toBe(0)
    expect(dashB.body.data.totalRevenue).toBe(0)
  })
})