import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Expenses CRUD & Filtering', () => {
  let token: string
  let categoryId: string
  let paymentMethodId: string

  beforeEach(async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Test Retail Store',
        name: 'Owner',
        email: 'owner@teststore.com',
        password: 'password123',
      })
    token = regRes.body.data.token

    const catRes = await request(app).get('/api/v1/categories').set('Authorization', `Bearer ${token}`)
    categoryId = catRes.body.data[0].id

    const pmRes = await request(app).get('/api/v1/payment-methods').set('Authorization', `Bearer ${token}`)
    paymentMethodId = pmRes.body.data[0].id
  })

  it('creates, retrieves, updates, and deletes an expense', async () => {
    // 1. Create
    const createRes = await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: '2026-08-15',
        amount: 1250.5,
        categoryId,
        paymentMethodId,
        description: 'Packaging boxes',
        notes: 'Bulk purchase',
      })
    expect(createRes.status).toBe(201)
    expect(createRes.body.data.amount).toBe(1250.5)
    const id = createRes.body.data.id

    // 2. Get By ID
    const getRes = await request(app).get(`/api/v1/expenses/${id}`).set('Authorization', `Bearer ${token}`)
    expect(getRes.status).toBe(200)
    expect(getRes.body.data.description).toBe('Packaging boxes')

    // 3. Update
    const updateRes = await request(app)
      .patch(`/api/v1/expenses/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 1300, description: 'Updated packaging boxes' })
    expect(updateRes.status).toBe(200)
    expect(updateRes.body.data.amount).toBe(1300)
    expect(updateRes.body.data.description).toBe('Updated packaging boxes')

    // 4. Delete
    const delRes = await request(app).delete(`/api/v1/expenses/${id}`).set('Authorization', `Bearer ${token}`)
    expect(delRes.status).toBe(200)

    const getDeleted = await request(app).get(`/api/v1/expenses/${id}`).set('Authorization', `Bearer ${token}`)
    expect(getDeleted.status).toBe(404)
  })

  it('supports server-side filtering by date range, search, and amount min/max', async () => {
    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-01', amount: 500, categoryId, paymentMethodId, description: 'Electricity bill' })

    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-10', amount: 3000, categoryId, paymentMethodId, description: 'Store Rent' })

    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-25', amount: 1200, categoryId, paymentMethodId, description: 'Internet broadband' })

    // Date filter
    const dateFiltered = await request(app)
      .get('/api/v1/expenses?dateFrom=2026-08-05&dateTo=2026-08-20')
      .set('Authorization', `Bearer ${token}`)
    expect(dateFiltered.body.data.length).toBe(1)
    expect(dateFiltered.body.data[0].description).toBe('Store Rent')

    // Text search
    const textFiltered = await request(app)
      .get('/api/v1/expenses?search=broadband')
      .set('Authorization', `Bearer ${token}`)
    expect(textFiltered.body.data.length).toBe(1)
    expect(textFiltered.body.data[0].description).toBe('Internet broadband')

    // Amount range
    const amountFiltered = await request(app)
      .get('/api/v1/expenses?amountMin=1000&amountMax=2000')
      .set('Authorization', `Bearer ${token}`)
    expect(amountFiltered.body.data.length).toBe(1)
    expect(amountFiltered.body.data[0].amount).toBe(1200)
  })

  it('updates stock quantity when an expense is linked to an inventory item', async () => {
    // Create inventory item
    const invRes = await request(app)
      .post('/api/v1/inventory')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'LED Bulbs 9W', sku: 'LED-09W', unit: 'pcs', currentStock: 10, reorderLevel: 5 })
    const invId = invRes.body.data.id

    // Purchase 20 units via Expense
    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: '2026-08-15',
        amount: 2000,
        categoryId,
        paymentMethodId,
        description: 'LED Bulbs Stock Restock',
        inventoryItemId: invId,
        inventoryQuantity: 20,
      })

    // Check inventory item stock updated to 10 + 20 = 30
    const checkInv = await request(app).get(`/api/v1/inventory/${invId}`).set('Authorization', `Bearer ${token}`)
    expect(checkInv.body.data.currentStock).toBe(30)
  })
})