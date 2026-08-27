import mongoose from 'mongoose'
import { Category } from '../models/Category.js'
import { PaymentMethod } from '../models/PaymentMethod.js'

export const DEFAULT_CATEGORIES = [
  'Inventory / Stock',
  'Rent',
  'Electricity',
  'Water',
  'Internet / Phone',
  'Salaries / Wages',
  'Transport',
  'Repairs & Maintenance',
  'Packaging',
  'Marketing',
  'Office Supplies',
  'Miscellaneous',
]

export const DEFAULT_PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'Other',
]

export async function seedStoreDefaults(storeId: mongoose.Types.ObjectId | string): Promise<{ categoriesCount: number; paymentMethodsCount: number }> {
  const storeObjectId = typeof storeId === 'string' ? new mongoose.Types.ObjectId(storeId) : storeId

  // Seed default categories
  const categoryDocs = DEFAULT_CATEGORIES.map((name) => ({
    storeId: storeObjectId,
    name,
    isActive: true,
    isDefault: true,
  }))
  await Category.insertMany(categoryDocs, { ordered: false }).catch(() => {})

  // Seed default payment methods
  const paymentMethodDocs = DEFAULT_PAYMENT_METHODS.map((name) => ({
    storeId: storeObjectId,
    name,
    isActive: true,
    isDefault: true,
  }))
  await PaymentMethod.insertMany(paymentMethodDocs, { ordered: false }).catch(() => {})

  const catCount = await Category.countDocuments({ storeId: storeObjectId })
  const pmCount = await PaymentMethod.countDocuments({ storeId: storeObjectId })

  return { categoriesCount: catCount, paymentMethodsCount: pmCount }
}