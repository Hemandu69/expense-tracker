import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'
import './setup.js'

describe('Backup and Restore Operations', () => {
  let token: string
  let categoryId: string
  let paymentMethodId: string

  beforeEach(async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        storeName: 'Backup Store',
        name: 'Owner',
        email: 'backup@teststore.com',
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
      .send({ date: '2026-08-10', amount: 800, categoryId, paymentMethodId, description: 'Cleaning Supplies' })
  })

  it('exports complete store backup JSON payload and restores it successfully', async () => {
    // 1. Export backup
    const exportRes = await request(app).get('/api/v1/backup/export').set('Authorization', `Bearer ${token}`)
    expect(exportRes.status).toBe(200)
    expect(exportRes.body.data.version).toBe('1.0')
    expect(exportRes.body.data.expenses.length).toBe(1)
    const backupDump = exportRes.body.data

    // 2. Create another expense
    await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-08-11', amount: 999, categoryId, paymentMethodId, description: 'Extra Expense' })

    const beforeRestore = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${token}`)
    expect(beforeRestore.body.data.length).toBe(2)

    // 3. Restore backup
    const restoreRes = await request(app)
      .post('/api/v1/backup/restore')
      .set('Authorization', `Bearer ${token}`)
      .send(backupDump)
    expect(restoreRes.status).toBe(200)

    // 4. Verify restored state
    const afterRestore = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${token}`)
    expect(afterRestore.body.data.length).toBe(1)
    expect(afterRestore.body.data[0].description).toBe('Cleaning Supplies')
  })
})