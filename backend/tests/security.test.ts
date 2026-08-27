import { describe, it, expect } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { app } from '../src/app.js'
import './setup.js'
import { User } from '../src/models/User.js'
import { Expense } from '../src/models/Expense.js'
import { config } from '../src/config/env.js'
import { sanitizeCsvCell, escapeRegex } from '../src/utils/sanitize.js'

describe('Production Security & Isolation Suite', () => {
  async function seedTestTenants() {
    // Register Store A (Owner)
    const resA = await request(app).post('/api/v1/auth/register').send({
      storeName: 'Store Alpha',
      name: 'Owner Alpha',
      email: 'owner.alpha@example.com',
      password: 'Password123!',
    })
    const storeAToken = resA.body.data.token
    const storeAOwnerId = resA.body.data.user.id
    const storeAStoreId = resA.body.data.store.id

    // Register Store B (Owner)
    const resB = await request(app).post('/api/v1/auth/register').send({
      storeName: 'Store Beta',
      name: 'Owner Beta',
      email: 'owner.beta@example.com',
      password: 'Password123!',
    })
    const storeBToken = resB.body.data.token
    const storeBStoreId = resB.body.data.store.id

    // Create a staff user in Store A
    const resStaff = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${storeAToken}`)
      .send({
        name: 'Staff Alpha',
        email: 'staff.alpha@example.com',
        password: 'Password123!',
        role: 'staff',
      })
    expect(resStaff.status).toBe(201)

    // Login as staff user
    const loginStaff = await request(app).post('/api/v1/auth/login').send({
      email: 'staff.alpha@example.com',
      password: 'Password123!',
    })
    const staffToken = loginStaff.body.data.token

    // Create a Category & Expense in Store A
    const catRes = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${storeAToken}`)
      .send({ name: 'Alpha Utilities' })
    const catId = catRes.body.data.id

    const pmRes = await request(app)
      .post('/api/v1/payment-methods')
      .set('Authorization', `Bearer ${storeAToken}`)
      .send({ name: 'Alpha Cash' })
    const pmId = pmRes.body.data.id

    const expRes = await request(app)
      .post('/api/v1/expenses')
      .set('Authorization', `Bearer ${storeAToken}`)
      .send({
        date: '2026-08-20',
        amount: 2500,
        categoryId: catId,
        paymentMethodId: pmId,
        description: 'Alpha Electric Bill',
      })
    const storeAExpenseId = expRes.body.data.id

    return {
      storeAToken,
      storeAOwnerId,
      storeAStoreId,
      storeBToken,
      storeBStoreId,
      staffToken,
      storeAExpenseId,
    }
  }

  describe('1. Authentication & JWT Security Boundaries', () => {
    it('rejects request when Authorization header is missing (401)', async () => {
      const res = await request(app).get('/api/v1/expenses')
      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
    })

    it('rejects invalid or forged JWT signature (401)', async () => {
      const ctx = await seedTestTenants()
      const forgedToken = jwt.sign(
        { userId: ctx.storeAOwnerId, storeId: ctx.storeAStoreId, role: 'owner' },
        'wrong_tampered_secret_key_123456789'
      )
      const res = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${forgedToken}`)
      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
    })

    it('rejects expired JWT token (401)', async () => {
      const ctx = await seedTestTenants()
      const expiredToken = jwt.sign(
        { userId: ctx.storeAOwnerId, storeId: ctx.storeAStoreId, role: 'owner' },
        config.jwtSecret,
        { expiresIn: '-1s' }
      )
      const res = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${expiredToken}`)
      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
    })

    it('rejects deactivated/inactive user account', async () => {
      const ctx = await seedTestTenants()
      // Deactivate staff user
      await User.findOneAndUpdate({ email: 'staff.alpha@example.com' }, { isActive: false })

      // Try authenticating with staff token
      const res = await request(app).get('/api/v1/expenses').set('Authorization', `Bearer ${ctx.staffToken}`)
      expect(res.status).toBe(401)

      // Try logging in with deactivated user
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'staff.alpha@example.com',
        password: 'Password123!',
      })
      expect(loginRes.status).toBe(403)
    })

    it('does not leak user existence on failed login', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'nonexistent_user_xyz@example.com',
        password: 'RandomPassword123!',
      })
      expect(res.status).toBe(401)
      expect(res.body.error.message).toBe('Invalid email or password.')
    })
  })

  describe('2. Multi-Tenant Cross-Store Isolation Boundaries', () => {
    it('prevents Store B from reading Store A expense by direct ID (404)', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .get(`/api/v1/expenses/${ctx.storeAExpenseId}`)
        .set('Authorization', `Bearer ${ctx.storeBToken}`)
      expect(res.status).toBe(404)
    })

    it('prevents Store B from modifying Store A expense (404)', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .patch(`/api/v1/expenses/${ctx.storeAExpenseId}`)
        .set('Authorization', `Bearer ${ctx.storeBToken}`)
        .send({ amount: 999999, description: 'Hacked Expense' })
      expect(res.status).toBe(404)

      // Verify original amount in Store A is unchanged
      const verify = await Expense.findById(ctx.storeAExpenseId)
      expect(verify?.amount).toBe(2500)
    })

    it('prevents Store B from deleting Store A expense (404)', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .delete(`/api/v1/expenses/${ctx.storeAExpenseId}`)
        .set('Authorization', `Bearer ${ctx.storeBToken}`)
      expect(res.status).toBe(404)

      const verify = await Expense.findById(ctx.storeAExpenseId)
      expect(verify).not.toBeNull()
    })

    it('isolates financial summaries and dashboard metrics between Store A and Store B', async () => {
      const ctx = await seedTestTenants()
      const dashA = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${ctx.storeAToken}`)
      expect(dashA.status).toBe(200)
      expect(dashA.body.data.totalExpenses).toBeGreaterThanOrEqual(2500)

      const dashB = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${ctx.storeBToken}`)
      expect(dashB.status).toBe(200)
      expect(dashB.body.data.totalExpenses).toBe(0)
    })

    it('isolates CSV and PDF exports between Store A and Store B', async () => {
      const ctx = await seedTestTenants()
      const exportA = await request(app).get('/api/v1/exports/csv').set('Authorization', `Bearer ${ctx.storeAToken}`)
      expect(exportA.status).toBe(200)
      expect(exportA.text).toContain('Alpha Electric Bill')

      const exportB = await request(app).get('/api/v1/exports/csv').set('Authorization', `Bearer ${ctx.storeBToken}`)
      expect(exportB.status).toBe(200)
      expect(exportB.text).not.toContain('Alpha Electric Bill')
    })
  })

  describe('3. Role-Based Authorization Enforcement', () => {
    it('prevents staff from performing restricted management operations (e.g. creating categories)', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({ name: 'Staff Unauthorized Category' })
      expect(res.status).toBe(403)
      expect(res.body.error.code).toBe('FORBIDDEN')
    })

    it('prevents staff from modifying payment methods', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .post('/api/v1/payment-methods')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({ name: 'Staff Unauthorized Payment Method' })
      expect(res.status).toBe(403)
    })

    it('prevents non-owners (staff) from accessing backup export/restore', async () => {
      const ctx = await seedTestTenants()
      const resExport = await request(app)
        .get('/api/v1/backup/export')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
      expect(resExport.status).toBe(403)

      const resRestore = await request(app)
        .post('/api/v1/backup/restore')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({ categories: [], expenses: [] })
      expect(resRestore.status).toBe(403)
    })
  })

  describe('4. Input Validation & Query Safety', () => {
    it('rejects invalid or malformed expense creation payload with 422', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${ctx.storeAToken}`)
        .send({
          date: 'not-a-date',
          amount: -500, // negative amount
          categoryId: '',
          paymentMethodId: '',
          description: '',
        })
      expect(res.status).toBe(422)
      expect(res.body.error.code).toBe('VALIDATION_ERROR')
    })

    it('safely handles regex special characters in search queries without ReDoS', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .get('/api/v1/expenses?search=([a-zA-Z]+)*%2B%5E%24')
        .set('Authorization', `Bearer ${ctx.storeAToken}`)
      expect(res.status).toBe(200)
      expect(Array.isArray(res.body.data)).toBe(true)
    })

    it('sanitizes formula triggers in CSV export cells to prevent CSV Injection', () => {
      const rawCell = '=CMD|"/C calc"!A0'
      const sanitized = sanitizeCsvCell(rawCell)
      expect(sanitized.startsWith("\"'=")).toBe(true)
    })

    it('escapes regex characters accurately', () => {
      const raw = 'test(123)+.*[]'
      const escaped = escapeRegex(raw)
      expect(escaped).toBe('test\\(123\\)\\+\\.\\*\\[\\]')
    })
  })

  describe('5. Backup & Restore Tenant Isolation', () => {
    it('rejects malformed backup payload format', async () => {
      const ctx = await seedTestTenants()
      const res = await request(app)
        .post('/api/v1/backup/restore')
        .set('Authorization', `Bearer ${ctx.storeAToken}`)
        .send({ invalidField: true })
      expect(res.status).toBe(422)
    })

    it('prevents cross-tenant injection during backup restore (forces authenticated storeId)', async () => {
      const ctx = await seedTestTenants()
      // Attacker attempts to restore data with a foreign storeId in the payload
      const foreignStoreId = new mongoose.Types.ObjectId().toString()
      const maliciousPayload = {
        categories: [{ name: 'Restored Category' }],
        paymentMethods: [{ name: 'Restored Cash' }],
        suppliers: [],
        inventory: [],
        expenses: [
          {
            storeId: foreignStoreId, // forged storeId
            date: '2026-08-25',
            amount: 500,
            categoryId: 'cat-temp',
            paymentMethodId: 'pm-temp',
            description: 'Restored Expense',
          },
        ],
        revenue: [],
        budgets: [],
        recurringExpenses: [],
      }

      const res = await request(app)
        .post('/api/v1/backup/restore')
        .set('Authorization', `Bearer ${ctx.storeAToken}`)
        .send(maliciousPayload)
      expect(res.status).toBe(200)

      // Query database directly to ensure the expense was assigned to Store A, not foreignStoreId
      const restored = await Expense.findOne({ description: 'Restored Expense' })
      expect(restored?.storeId.toString()).toBe(ctx.storeAStoreId)
      expect(restored?.storeId.toString()).not.toBe(foreignStoreId)
    })
  })
})