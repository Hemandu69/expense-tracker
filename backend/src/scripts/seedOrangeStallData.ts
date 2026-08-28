import mongoose from 'mongoose'
import { connectDB, disconnectDB } from '../config/db.js'
import { User } from '../models/User.js'
import { Store } from '../models/Store.js'
import { Category } from '../models/Category.js'
import { PaymentMethod } from '../models/PaymentMethod.js'
import { Expense } from '../models/Expense.js'
import { Revenue } from '../models/Revenue.js'
import { Budget } from '../models/Budget.js'
import { authService } from '../services/authService.js'

async function getOrCreateCategory(storeId: mongoose.Types.ObjectId, name: string): Promise<mongoose.Types.ObjectId> {
  let cat = await Category.findOne({ storeId, name: { $regex: new RegExp(`^${name}$`, 'i') } })
  if (!cat) {
    cat = await Category.create({ storeId, name, isActive: true, isDefault: false })
    console.log(`  + Created Category: "${name}"`)
  }
  return cat._id
}

async function getOrCreatePaymentMethod(storeId: mongoose.Types.ObjectId, name: string): Promise<mongoose.Types.ObjectId> {
  let pm = await PaymentMethod.findOne({ storeId, name: { $regex: new RegExp(`^${name}$`, 'i') } })
  if (!pm) {
    pm = await PaymentMethod.create({ storeId, name, isActive: true, isDefault: false })
    console.log(`  + Created Payment Method: "${name}"`)
  }
  return pm._id
}

/**
 * Seeds a realistic month of bookkeeping for a roadside orange (Nagpur santra) vendor:
 * wholesale APMC mandi purchases, cart transport, ice/packaging, municipal vending fee,
 * equipment repairs, helper wages, and daily retail sales — all priced against real
 * Indian mandi/retail rate ranges for the crop rather than arbitrary numbers.
 */
export async function seedOrangeStallData() {
  console.log('--- Seeding Roadside Orange Stall Data ---')
  await connectDB()

  const targetEmail = process.env.TEST_USER_EMAIL || 'hemendu@gmail.com'
  const targetPassword = process.env.TEST_USER_PASSWORD || '1234567890'

  let user = await User.findOne({ email: targetEmail.toLowerCase().trim() })
  let store: any = null

  if (!user) {
    console.log(`User ${targetEmail} does not exist. Creating store & user...`)
    const result = await authService.register({
      storeName: 'Ramesh Orange Stall',
      name: 'Ramesh',
      email: targetEmail,
      password: targetPassword,
    })
    user = await User.findById(result.user.id)
    store = await Store.findById(result.store.id)
    console.log(`✓ Created user ${targetEmail} and store "${store?.name}" (${store?._id})`)
  } else {
    store = await Store.findById(user.storeId)
    console.log(`✓ Found existing user ${targetEmail} (${user._id}) for store "${store?.name}" (${store?._id})`)
  }

  if (!user || !store) {
    throw new Error('Failed to resolve user and store.')
  }

  const storeId = store._id
  const userId = user._id

  console.log('\nResolving Category IDs...')
  const catOrangeStock = await getOrCreateCategory(storeId, 'Orange Stock (Wholesale)')
  const catTransport = await getOrCreateCategory(storeId, 'Transport')
  const catPackaging = await getOrCreateCategory(storeId, 'Packaging')
  const catVendingFee = await getOrCreateCategory(storeId, 'Vending Fee & Municipal Tax')
  const catRepairs = await getOrCreateCategory(storeId, 'Repairs & Maintenance')
  const catWages = await getOrCreateCategory(storeId, 'Salaries / Wages')

  console.log('\nResolving Payment Method IDs...')
  const pmCash = await getOrCreatePaymentMethod(storeId, 'Cash')
  const pmUpi = await getOrCreatePaymentMethod(storeId, 'UPI')

  // Wholesale rate ₹35-40/kg (Nagpur santra, APMC mandi, Aug/Ambia-season supply),
  // retail roadside rate ₹55-65/kg — both within real current Indian mandi/retail ranges.
  const expensesToSeed = [
    { date: '2026-08-01', amount: 3040, categoryId: catOrangeStock, paymentMethodId: pmCash, description: 'Wholesale orange purchase - APMC mandi', notes: '80 kg Nagpur santra @ ₹38/kg' },
    { date: '2026-08-01', amount: 150, categoryId: catTransport, paymentMethodId: pmCash, description: 'Handcart & auto fare, mandi to stall', notes: 'Morning stock transport charge' },
    { date: '2026-08-03', amount: 120, categoryId: catPackaging, paymentMethodId: pmCash, description: 'Ice blocks for keeping stock fresh', notes: 'Two ice slabs, roadside display' },
    { date: '2026-08-05', amount: 3150, categoryId: catOrangeStock, paymentMethodId: pmCash, description: 'Wholesale orange purchase - APMC mandi', notes: '90 kg Nagpur santra @ ₹35/kg' },
    { date: '2026-08-06', amount: 180, categoryId: catPackaging, paymentMethodId: pmCash, description: 'Plastic carry bags & paper cones', notes: 'Packaging restock for the week' },
    { date: '2026-08-08', amount: 350, categoryId: catVendingFee, paymentMethodId: pmCash, description: 'Weekly roadside vending fee', notes: 'Municipal corporation hawker fee' },
    { date: '2026-08-12', amount: 4000, categoryId: catOrangeStock, paymentMethodId: pmUpi, description: 'Wholesale orange purchase - APMC mandi', notes: '100 kg Nagpur santra @ ₹40/kg' },
    { date: '2026-08-15', amount: 200, categoryId: catRepairs, paymentMethodId: pmCash, description: 'Weighing scale (kata) repair & calibration', notes: 'Spring balance servicing' },
    { date: '2026-08-20', amount: 500, categoryId: catWages, paymentMethodId: pmCash, description: 'Helper wage - market day', notes: 'Extra hand for busy Saturday sales' },
    { date: '2026-08-24', amount: 350, categoryId: catRepairs, paymentMethodId: pmCash, description: 'Handcart wheel & tarpaulin repair', notes: 'Wheel bearing replaced, cover patched' },
  ]

  const revenuesToSeed = [
    { date: '2026-08-01', amount: 1080, source: 'Orange Sales', description: 'Evening roadside sales', notes: '18 kg sold @ ~₹60/kg' },
    { date: '2026-08-02', amount: 1280, source: 'Orange Sales', description: 'Daily roadside sales', notes: '22 kg sold @ ~₹58/kg' },
    { date: '2026-08-03', amount: 1240, source: 'Orange Sales', description: 'Daily roadside sales', notes: '20 kg sold @ ~₹62/kg' },
    { date: '2026-08-04', amount: 1375, source: 'Orange Sales', description: 'Daily roadside sales (UPI)', notes: '25 kg sold @ ~₹55/kg, QR code payments' },
    { date: '2026-08-06', amount: 2275, source: 'Orange Sales', description: 'Weekend rush sales', notes: '35 kg sold @ ~₹65/kg, Saturday footfall' },
    { date: '2026-08-09', amount: 1440, source: 'Orange Sales', description: 'Daily roadside sales', notes: '24 kg sold @ ~₹60/kg' },
    { date: '2026-08-13', amount: 1625, source: 'Orange Sales', description: 'Daily roadside sales', notes: '28 kg sold @ ~₹58/kg' },
    { date: '2026-08-16', amount: 2080, source: 'Orange Sales', description: 'Weekend rush sales (UPI)', notes: '32 kg sold @ ~₹65/kg' },
    { date: '2026-08-21', amount: 1200, source: 'Orange Sales', description: 'Daily roadside sales', notes: '20 kg sold @ ~₹60/kg' },
    { date: '2026-08-25', amount: 1610, source: 'Orange Sales', description: 'Daily roadside sales', notes: '26 kg sold @ ~₹62/kg' },
  ]

  const budgetsToSeed = [
    { categoryId: catOrangeStock, period: 'monthly' as const, limit: 15000, alertThreshold: 80 },
    { categoryId: catTransport, period: 'monthly' as const, limit: 500, alertThreshold: 80 },
    { categoryId: catPackaging, period: 'monthly' as const, limit: 800, alertThreshold: 80 },
    { categoryId: catVendingFee, period: 'monthly' as const, limit: 1500, alertThreshold: 80 },
    { categoryId: catRepairs, period: 'monthly' as const, limit: 400, alertThreshold: 80 }, // intentionally tight: actual repairs (₹550) exceed this, exercising the over-budget alert
  ]

  console.log('\nSeeding Expenses...')
  let expensesInserted = 0
  let expensesSkipped = 0
  for (const exp of expensesToSeed) {
    const existing = await Expense.findOne({ storeId, date: exp.date, amount: exp.amount, description: exp.description })
    if (existing) {
      expensesSkipped++
    } else {
      await Expense.create({ storeId, createdBy: userId, ...exp })
      expensesInserted++
      console.log(`  + Inserted Expense: ₹${exp.amount.toLocaleString()} on ${exp.date} (${exp.description})`)
    }
  }
  console.log(`✓ Expenses Status: ${expensesInserted} inserted, ${expensesSkipped} skipped (already present)`)

  console.log('\nSeeding Revenue...')
  let revenuesInserted = 0
  let revenuesSkipped = 0
  for (const rev of revenuesToSeed) {
    const existing = await Revenue.findOne({ storeId, date: rev.date, amount: rev.amount, description: rev.description })
    if (existing) {
      revenuesSkipped++
    } else {
      await Revenue.create({ storeId, createdBy: userId, ...rev })
      revenuesInserted++
      console.log(`  + Inserted Revenue: ₹${rev.amount.toLocaleString()} on ${rev.date} (${rev.description})`)
    }
  }
  console.log(`✓ Revenue Status: ${revenuesInserted} inserted, ${revenuesSkipped} skipped (already present)`)

  console.log('\nSeeding Budgets...')
  let budgetsInserted = 0
  let budgetsSkipped = 0
  for (const bud of budgetsToSeed) {
    const existing = await Budget.findOne({ storeId, categoryId: bud.categoryId, period: bud.period })
    if (existing) {
      budgetsSkipped++
    } else {
      await Budget.create({ storeId, categoryId: bud.categoryId, period: bud.period, limit: bud.limit, alertThreshold: bud.alertThreshold })
      budgetsInserted++
      console.log(`  + Inserted Budget: ₹${bud.limit.toLocaleString()}/${bud.period} limit for category ${bud.categoryId}`)
    }
  }
  console.log(`✓ Budget Status: ${budgetsInserted} inserted, ${budgetsSkipped} skipped (already present)`)

  const totalExpAgg = await Expense.aggregate([
    { $match: { storeId: new mongoose.Types.ObjectId(storeId) } },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ])
  const totalRevAgg = await Revenue.aggregate([
    { $match: { storeId: new mongoose.Types.ObjectId(storeId) } },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ])

  const currentTotalExpenses = totalExpAgg[0]?.total || 0
  const currentExpenseCount = totalExpAgg[0]?.count || 0
  const currentTotalRevenue = totalRevAgg[0]?.total || 0
  const currentRevenueCount = totalRevAgg[0]?.count || 0

  console.log('\n================ FINANCIAL TOTALS SUMMARY ================')
  console.log(`Store: "${store.name}" (${storeId})`)
  console.log(`Total Expense Records: ${currentExpenseCount} | Sum: ₹${currentTotalExpenses.toLocaleString()}`)
  console.log(`Total Revenue Records: ${currentRevenueCount} | Sum: ₹${currentTotalRevenue.toLocaleString()}`)
  console.log(`Net Profit / Loss:     ₹${(currentTotalRevenue - currentTotalExpenses).toLocaleString()}`)
  console.log('==========================================================\n')

  await disconnectDB()
  console.log('--- Seeding Completed Successfully ---')
}

seedOrangeStallData().catch((err) => {
  console.error('Seeding failed:', err)
  process.exit(1)
})
