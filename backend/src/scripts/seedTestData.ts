import mongoose from 'mongoose'
import { connectDB, disconnectDB } from '../config/db.js'
import { User } from '../models/User.js'
import { Store } from '../models/Store.js'
import { Category } from '../models/Category.js'
import { PaymentMethod } from '../models/PaymentMethod.js'
import { Expense } from '../models/Expense.js'
import { Revenue } from '../models/Revenue.js'
import { authService } from '../services/authService.js'

async function getOrCreateCategory(storeId: mongoose.Types.ObjectId, name: string): Promise<mongoose.Types.ObjectId> {
  let cat = await Category.findOne({ storeId, name: { $regex: new RegExp(`^${name}$`, 'i') } })
  if (!cat) {
    cat = await Category.create({
      storeId,
      name,
      isActive: true,
      isDefault: false,
    })
    console.log(`  + Created Category: "${name}"`)
  }
  return cat._id
}

async function getOrCreatePaymentMethod(storeId: mongoose.Types.ObjectId, name: string): Promise<mongoose.Types.ObjectId> {
  let pm = await PaymentMethod.findOne({ storeId, name: { $regex: new RegExp(`^${name}$`, 'i') } })
  if (!pm) {
    pm = await PaymentMethod.create({
      storeId,
      name,
      isActive: true,
      isDefault: false,
    })
    console.log(`  + Created Payment Method: "${name}"`)
  }
  return pm._id
}

export async function seedTestData() {
  console.log('--- Starting Development Test Data Seeding ---')
  await connectDB()

  const targetEmail = process.env.TEST_USER_EMAIL || 'hemendu@gmail.com'
  const targetPassword = process.env.TEST_USER_PASSWORD || '1234567890'

  let user = await User.findOne({ email: targetEmail.toLowerCase().trim() })
  let store: any = null

  if (!user) {
    console.log(`User ${targetEmail} does not exist. Creating store & user...`)
    const result = await authService.register({
      storeName: 'Shree Ganesh Mart',
      name: 'Hemendu',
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

  // 1. Resolve Category IDs
  console.log('\nResolving Category IDs...')
  const catInventory = await getOrCreateCategory(storeId, 'Inventory / Stock')
  const catRent = await getOrCreateCategory(storeId, 'Rent')
  const catElectricity = await getOrCreateCategory(storeId, 'Electricity')
  const catPackaging = await getOrCreateCategory(storeId, 'Packaging')
  const catTransport = await getOrCreateCategory(storeId, 'Transport')
  const catSalaries = await getOrCreateCategory(storeId, 'Salaries')
  const catInternet = await getOrCreateCategory(storeId, 'Internet / Phone')
  const catRepairs = await getOrCreateCategory(storeId, 'Repairs')
  const catMarketing = await getOrCreateCategory(storeId, 'Marketing')

  // 2. Resolve Payment Method IDs
  console.log('\nResolving Payment Method IDs...')
  const pmUpi = await getOrCreatePaymentMethod(storeId, 'UPI')
  const pmBank = await getOrCreatePaymentMethod(storeId, 'Bank Transfer')
  const pmCash = await getOrCreatePaymentMethod(storeId, 'Cash')
  const pmDebit = await getOrCreatePaymentMethod(storeId, 'Debit Card')

  // 3. Define 10 Expenses
  const expensesToSeed = [
    {
      date: '2026-08-02',
      amount: 18500,
      categoryId: catInventory,
      paymentMethodId: pmUpi,
      description: 'Wholesale stock purchase',
      notes: 'Initial inventory replenishment for August',
    },
    {
      date: '2026-08-05',
      amount: 15000,
      categoryId: catRent,
      paymentMethodId: pmBank,
      description: 'Monthly shop rent',
      notes: 'Main storefront retail rent payment',
    },
    {
      date: '2026-08-08',
      amount: 3250,
      categoryId: catElectricity,
      paymentMethodId: pmUpi,
      description: 'Electricity bill',
      notes: 'Monthly utility power consumption',
    },
    {
      date: '2026-08-11',
      amount: 1850,
      categoryId: catPackaging,
      paymentMethodId: pmCash,
      description: 'Shopping bags and packaging',
      notes: 'Biodegradable carry bags supply',
    },
    {
      date: '2026-08-14',
      amount: 2400,
      categoryId: catTransport,
      paymentMethodId: pmCash,
      description: 'Local stock transportation',
      notes: 'Tempo freight charge for wholesale delivery',
    },
    {
      date: '2026-08-17',
      amount: 12750,
      categoryId: catInventory,
      paymentMethodId: pmUpi,
      description: 'Grocery and retail stock',
      notes: 'Packaged goods and FMCG restocking',
    },
    {
      date: '2026-08-20',
      amount: 10000,
      categoryId: catSalaries,
      paymentMethodId: pmBank,
      description: 'Staff salary',
      notes: 'Store helper monthly salary',
    },
    {
      date: '2026-08-23',
      amount: 999,
      categoryId: catInternet,
      paymentMethodId: pmUpi,
      description: 'Store internet bill',
      notes: 'Fiber broadband subscription',
    },
    {
      date: '2026-08-25',
      amount: 2200,
      categoryId: catRepairs,
      paymentMethodId: pmDebit,
      description: 'Refrigerator repair',
      notes: 'Compressor check and gas refill',
    },
    {
      date: '2026-08-27',
      amount: 3500,
      categoryId: catMarketing,
      paymentMethodId: pmUpi,
      description: 'Local promotional campaign',
      notes: 'Flyer distribution and neighborhood banner',
    },
  ]

  // 4. Define 10 Revenue Records
  const revenuesToSeed = [
    {
      date: '2026-08-03',
      amount: 22500,
      source: 'Retail Sales',
      description: 'Daily counter retail sales',
      notes: 'Regular weekday customer footfall',
    },
    {
      date: '2026-08-06',
      amount: 18750,
      source: 'Retail Sales',
      description: 'Daily counter retail sales',
      notes: 'FMCG and beverage sales',
    },
    {
      date: '2026-08-09',
      amount: 31200,
      source: 'Retail Sales',
      description: 'Weekend retail sales',
      notes: 'High weekend volume grocery sales',
    },
    {
      date: '2026-08-12',
      amount: 16400,
      source: 'UPI Sales',
      description: 'Online & digital UPI sales',
      notes: 'Digital QR payments at billing counter',
    },
    {
      date: '2026-08-15',
      amount: 27850,
      source: 'Retail Sales',
      description: 'Holiday store sales',
      notes: 'Independence day festival customer rush',
    },
    {
      date: '2026-08-18',
      amount: 21300,
      source: 'Retail Sales',
      description: 'Daily counter retail sales',
      notes: 'Mid-month grocery replenishment orders',
    },
    {
      date: '2026-08-21',
      amount: 35600,
      source: 'Weekend Sales',
      description: 'Weekend sales rush',
      notes: 'Peak weekend footfall and retail billing',
    },
    {
      date: '2026-08-24',
      amount: 19450,
      source: 'Retail Sales',
      description: 'Weekday retail sales',
      notes: 'Morning and evening grocery sales',
    },
    {
      date: '2026-08-26',
      amount: 28900,
      source: 'Retail Sales',
      description: 'Bulk customer retail sales',
      notes: 'Large family shopping orders',
    },
    {
      date: '2026-08-27',
      amount: 24700,
      source: 'Retail Sales',
      description: 'Today daily counter sales',
      notes: 'Daily counter register total',
    },
  ]

  // 5. Seed Expenses (Idempotent)
  console.log('\nSeeding Expenses...')
  let expensesInserted = 0
  let expensesSkipped = 0
  for (const exp of expensesToSeed) {
    const existing = await Expense.findOne({
      storeId,
      date: exp.date,
      amount: exp.amount,
      description: exp.description,
    })

    if (existing) {
      expensesSkipped++
    } else {
      await Expense.create({
        storeId,
        createdBy: userId,
        ...exp,
      })
      expensesInserted++
      console.log(`  + Inserted Expense: ₹${exp.amount.toLocaleString()} on ${exp.date} (${exp.description})`)
    }
  }
  console.log(`✓ Expenses Status: ${expensesInserted} inserted, ${expensesSkipped} skipped (already present)`)

  // 6. Seed Revenue (Idempotent)
  console.log('\nSeeding Revenue...')
  let revenuesInserted = 0
  let revenuesSkipped = 0
  for (const rev of revenuesToSeed) {
    const existing = await Revenue.findOne({
      storeId,
      date: rev.date,
      amount: rev.amount,
      description: rev.description,
    })

    if (existing) {
      revenuesSkipped++
    } else {
      await Revenue.create({
        storeId,
        createdBy: userId,
        ...rev,
      })
      revenuesInserted++
      console.log(`  + Inserted Revenue: ₹${rev.amount.toLocaleString()} on ${rev.date} (${rev.source})`)
    }
  }
  console.log(`✓ Revenue Status: ${revenuesInserted} inserted, ${revenuesSkipped} skipped (already present)`)

  // 7. Verify Totals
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
  const currentNetProfit = currentTotalRevenue - currentTotalExpenses

  console.log('\n================ FINANCIAL TOTALS SUMMARY ================')
  console.log(`Store: "${store.name}" (${storeId})`)
  console.log(`Total Expense Records: ${currentExpenseCount} | Sum: ₹${currentTotalExpenses.toLocaleString()}`)
  console.log(`Total Revenue Records: ${currentRevenueCount} | Sum: ₹${currentTotalRevenue.toLocaleString()}`)
  console.log(`Net Profit / Loss:     ₹${currentNetProfit.toLocaleString()}`)
  console.log('==========================================================\n')

  await disconnectDB()
  console.log('--- Seeding Completed Successfully ---')
}

seedTestData().catch((err) => {
  console.error('Seeding failed:', err)
  process.exit(1)
})