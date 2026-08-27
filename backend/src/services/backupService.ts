import mongoose from 'mongoose'
import { Store } from '../models/Store.js'
import { Category } from '../models/Category.js'
import { PaymentMethod } from '../models/PaymentMethod.js'
import { Supplier } from '../models/Supplier.js'
import { InventoryItem } from '../models/InventoryItem.js'
import { Expense } from '../models/Expense.js'
import { Revenue } from '../models/Revenue.js'
import { Budget } from '../models/Budget.js'
import { RecurringExpense } from '../models/RecurringExpense.js'
import { ApiError } from '../utils/apiError.js'

export interface BackupDataPayload {
  version: string
  exportedAt: string
  store: any
  categories: any[]
  paymentMethods: any[]
  suppliers: any[]
  inventory: any[]
  expenses: any[]
  revenue: any[]
  budgets: any[]
  recurringExpenses: any[]
}

export const backupService = {
  async exportBackup(storeId: string): Promise<BackupDataPayload> {
    const storeObjectId = new mongoose.Types.ObjectId(storeId)

    const [store, categories, paymentMethods, suppliers, inventory, expenses, revenue, budgets, recurringExpenses] = await Promise.all([
      Store.findById(storeObjectId),
      Category.find({ storeId: storeObjectId }),
      PaymentMethod.find({ storeId: storeObjectId }),
      Supplier.find({ storeId: storeObjectId }),
      InventoryItem.find({ storeId: storeObjectId }),
      Expense.find({ storeId: storeObjectId }),
      Revenue.find({ storeId: storeObjectId }),
      Budget.find({ storeId: storeObjectId }),
      RecurringExpense.find({ storeId: storeObjectId }),
    ])

    if (!store) throw ApiError.notFound('Store not found.')

    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      store: store.toJSON(),
      categories: categories.map((c) => c.toJSON()),
      paymentMethods: paymentMethods.map((p) => p.toJSON()),
      suppliers: suppliers.map((s) => s.toJSON()),
      inventory: inventory.map((i) => i.toJSON()),
      expenses: expenses.map((e) => e.toJSON()),
      revenue: revenue.map((r) => r.toJSON()),
      budgets: budgets.map((b) => b.toJSON()),
      recurringExpenses: recurringExpenses.map((re) => re.toJSON()),
    }
  },

  async restoreBackup(storeId: string, userId: string, data: BackupDataPayload): Promise<{ restoredCount: number; message: string }> {
    if (!data || !Array.isArray(data.categories) || !Array.isArray(data.expenses)) {
      throw ApiError.badRequest('Invalid backup format. Required collections are missing.')
    }

    const storeObjectId = new mongoose.Types.ObjectId(storeId)
    const userObjectId = new mongoose.Types.ObjectId(userId)

    const session = await mongoose.startSession()
    try {
      await session.withTransaction(async () => {
        // Clear existing store domain records
        await Promise.all([
          Category.deleteMany({ storeId: storeObjectId }, { session }),
          PaymentMethod.deleteMany({ storeId: storeObjectId }, { session }),
          Supplier.deleteMany({ storeId: storeObjectId }, { session }),
          InventoryItem.deleteMany({ storeId: storeObjectId }, { session }),
          Expense.deleteMany({ storeId: storeObjectId }, { session }),
          Revenue.deleteMany({ storeId: storeObjectId }, { session }),
          Budget.deleteMany({ storeId: storeObjectId }, { session }),
          RecurringExpense.deleteMany({ storeId: storeObjectId }, { session }),
        ])

        // Mapping from old IDs to new ObjectIds
        const categoryMap = new Map<string, string>()
        const paymentMap = new Map<string, string>()
        const supplierMap = new Map<string, string>()

        if (data.categories?.length) {
          const inserted = await Category.insertMany(
            data.categories.map((c) => ({
              storeId: storeObjectId,
              name: c.name,
              isActive: c.isActive ?? true,
              isDefault: c.isDefault ?? false,
            })),
            { session }
          )
          data.categories.forEach((c, idx) => {
            if (c.id && inserted[idx]) categoryMap.set(c.id, inserted[idx]._id.toString())
          })
        }

        if (data.paymentMethods?.length) {
          const inserted = await PaymentMethod.insertMany(
            data.paymentMethods.map((p) => ({
              storeId: storeObjectId,
              name: p.name,
              isActive: p.isActive ?? true,
              isDefault: p.isDefault ?? false,
            })),
            { session }
          )
          data.paymentMethods.forEach((p, idx) => {
            if (p.id && inserted[idx]) paymentMap.set(p.id, inserted[idx]._id.toString())
          })
        }

        if (data.suppliers?.length) {
          const inserted = await Supplier.insertMany(
            data.suppliers.map((s) => ({
              storeId: storeObjectId,
              name: s.name,
              contactName: s.contactName,
              phone: s.phone,
              email: s.email,
              isActive: s.isActive ?? true,
            })),
            { session }
          )
          data.suppliers.forEach((s, idx) => {
            if (s.id && inserted[idx]) supplierMap.set(s.id, inserted[idx]._id.toString())
          })
        }

        if (data.inventory?.length) {
          await InventoryItem.insertMany(
            data.inventory.map((i) => ({
              storeId: storeObjectId,
              name: i.name,
              sku: i.sku,
              categoryId: i.categoryId ? categoryMap.get(i.categoryId) || i.categoryId : undefined,
              unit: i.unit || 'pcs',
              currentStock: i.currentStock ?? 0,
              reorderLevel: i.reorderLevel ?? 0,
            })),
            { session }
          )
        }

        if (data.expenses?.length) {
          await Expense.insertMany(
            data.expenses.map((e) => ({
              storeId: storeObjectId,
              createdBy: userObjectId,
              date: e.date,
              amount: e.amount,
              categoryId: categoryMap.get(e.categoryId) || e.categoryId,
              paymentMethodId: paymentMap.get(e.paymentMethodId) || e.paymentMethodId,
              supplierId: e.supplierId ? supplierMap.get(e.supplierId) || e.supplierId : undefined,
              description: e.description,
              notes: e.notes,
            })),
            { session }
          )
        }

        if (data.revenue?.length) {
          await Revenue.insertMany(
            data.revenue.map((r) => ({
              storeId: storeObjectId,
              createdBy: userObjectId,
              date: r.date,
              amount: r.amount,
              source: r.source,
              description: r.description,
              notes: r.notes,
            })),
            { session }
          )
        }

        if (data.budgets?.length) {
          await Budget.insertMany(
            data.budgets.map((b) => ({
              storeId: storeObjectId,
              categoryId: categoryMap.get(b.categoryId) || b.categoryId,
              period: b.period || 'monthly',
              limit: b.limit,
              alertThreshold: b.alertThreshold || 80,
            })),
            { session }
          )
        }

        if (data.recurringExpenses?.length) {
          await RecurringExpense.insertMany(
            data.recurringExpenses.map((re) => ({
              storeId: storeObjectId,
              createdBy: userObjectId,
              amount: re.amount,
              categoryId: categoryMap.get(re.categoryId) || re.categoryId,
              paymentMethodId: paymentMap.get(re.paymentMethodId) || re.paymentMethodId,
              supplierId: re.supplierId ? supplierMap.get(re.supplierId) || re.supplierId : undefined,
              description: re.description,
              frequency: re.frequency || 'monthly',
              startDate: re.startDate,
              endDate: re.endDate,
              isActive: re.isActive ?? true,
            })),
            { session }
          )
        }
      })

      const totalRestored = (data.expenses?.length || 0) + (data.revenue?.length || 0) + (data.categories?.length || 0)
      return { restoredCount: totalRestored, message: 'Store data restored successfully.' }
    } finally {
      await session.endSession()
    }
  },
}