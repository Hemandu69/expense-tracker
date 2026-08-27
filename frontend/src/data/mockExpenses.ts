import type { Expense } from '@/types'
import { createSeededRandom, pick, randomInt } from './seedRandom'
import { mockRecurring } from './mockRecurring'

const random = createSeededRandom(42)

const PERIOD_START = new Date('2026-04-01T00:00:00.000Z')
const TODAY = new Date('2026-08-27T00:00:00.000Z')

function iso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function timestamp(dateIso: string): string {
  return `${dateIso}T${String(randomInt(random, 8, 19)).padStart(2, '0')}:${String(randomInt(random, 0, 59)).padStart(2, '0')}:00.000Z`
}

interface CategoryProfile {
  categoryId: string
  descriptions: string[]
  min: number
  max: number
  suppliers: string[]
  supplierChance: number
}

const PROFILES: CategoryProfile[] = [
  {
    categoryId: 'cat-inventory',
    descriptions: ['Rice & pulses restock', 'Grocery restock — general', 'Cooking oil bulk order', 'Tea & beverages restock', 'Snacks & packaged food restock'],
    min: 3000,
    max: 42000,
    suppliers: ['sup-radhika'],
    supplierChance: 0.9,
  },
  {
    categoryId: 'cat-electricity',
    descriptions: ['Monthly electricity bill', 'BESCOM electricity payment'],
    min: 2800,
    max: 6500,
    suppliers: [],
    supplierChance: 0,
  },
  {
    categoryId: 'cat-water',
    descriptions: ['Water supply bill', 'Water tanker charges'],
    min: 400,
    max: 1200,
    suppliers: [],
    supplierChance: 0,
  },
  {
    categoryId: 'cat-transport',
    descriptions: ['Local delivery charges', 'Auto/cab fare for supply pickup', 'Fuel for delivery bike', 'Courier charges'],
    min: 150,
    max: 2200,
    suppliers: ['sup-citylogistics'],
    supplierChance: 0.5,
  },
  {
    categoryId: 'cat-repairs',
    descriptions: ['Refrigerator repair', 'Shop shutter repair', 'AC servicing', 'Plumbing fix'],
    min: 500,
    max: 8500,
    suppliers: [],
    supplierChance: 0.1,
  },
  {
    categoryId: 'cat-packaging',
    descriptions: ['Carry bags order', 'Packaging boxes order', 'Printed labels order'],
    min: 800,
    max: 9000,
    suppliers: ['sup-shreeganesh'],
    supplierChance: 0.85,
  },
  {
    categoryId: 'cat-marketing',
    descriptions: ['Festival offer banners', 'Local newspaper ad', 'Social media promotion', 'Pamphlet printing'],
    min: 500,
    max: 6000,
    suppliers: [],
    supplierChance: 0.1,
  },
  {
    categoryId: 'cat-office',
    descriptions: ['Stationery purchase', 'Printer paper & ink', 'Billing register books'],
    min: 200,
    max: 3500,
    suppliers: [],
    supplierChance: 0,
  },
  {
    categoryId: 'cat-misc',
    descriptions: ['Miscellaneous shop expense', 'Tea & refreshments for staff', 'Cleaning supplies'],
    min: 150,
    max: 2000,
    suppliers: [],
    supplierChance: 0,
  },
]

const PAYMENT_METHOD_WEIGHTS: { id: string; weight: number }[] = [
  { id: 'pm-cash', weight: 35 },
  { id: 'pm-upi', weight: 35 },
  { id: 'pm-debit', weight: 10 },
  { id: 'pm-credit', weight: 5 },
  { id: 'pm-bank', weight: 13 },
  { id: 'pm-other', weight: 2 },
]

function weightedPaymentMethod(): string {
  const total = PAYMENT_METHOD_WEIGHTS.reduce((sum, w) => sum + w.weight, 0)
  let roll = random() * total
  for (const w of PAYMENT_METHOD_WEIGHTS) {
    if (roll < w.weight) return w.id
    roll -= w.weight
  }
  return 'pm-cash'
}

function randomDateInRange(start: Date, end: Date): Date {
  const startMs = start.getTime()
  const endMs = end.getTime()
  return new Date(startMs + random() * (endMs - startMs))
}

const NOTE_POOL = [
  'Paid in full, no balance due.',
  'Verify against next month statement.',
  'Approved by store manager.',
  'Urgent — needed before weekend rush.',
]

let counter = 0
function nextId(prefix: string): string {
  counter += 1
  return `${prefix}-${counter}`
}

const expenses: Expense[] = []

// One-off expenses across the period, weighted toward more recent months.
for (const profile of PROFILES) {
  const count = profile.categoryId === 'cat-inventory' ? 14 : randomInt(random, 3, 6)
  for (let i = 0; i < count; i++) {
    const date = randomDateInRange(PERIOD_START, TODAY)
    const dateIso = iso(date)
    const hasSupplier = profile.suppliers.length > 0 && random() < profile.supplierChance
    const amount = randomInt(random, profile.min, profile.max)
    const createdAt = timestamp(dateIso)
    expenses.push({
      id: nextId('exp'),
      date: dateIso,
      amount,
      categoryId: profile.categoryId,
      paymentMethodId: weightedPaymentMethod(),
      supplierId: hasSupplier ? pick(random, profile.suppliers) : undefined,
      description: pick(random, profile.descriptions),
      notes: random() < 0.25 ? pick(random, NOTE_POOL) : undefined,
      createdAt,
      updatedAt: createdAt,
    })
  }
}

// Recurring-generated instances (rent, internet, salaries, quarterly pest control).
for (const rule of mockRecurring) {
  if (!rule.isActive && rule.id !== 'rec-pest') continue
  const cursor = new Date(rule.startDate + 'T00:00:00.000Z')
  const step = rule.frequency === 'monthly' ? 1 : rule.frequency === 'quarterly' ? 3 : rule.frequency === 'weekly' ? 0 : 12
  while (cursor <= TODAY) {
    const withinWindow = cursor >= PERIOD_START || rule.frequency === 'quarterly'
    const endOk = !rule.endDate || iso(cursor) <= rule.endDate
    if (withinWindow && endOk) {
      const dateIso = iso(cursor)
      const createdAt = timestamp(dateIso)
      expenses.push({
        id: nextId('exp-rec'),
        date: dateIso,
        amount: rule.amount + randomInt(random, -50, 50),
        categoryId: rule.categoryId,
        paymentMethodId: rule.paymentMethodId,
        supplierId: rule.supplierId,
        description: rule.description,
        recurringExpenseId: rule.id,
        createdAt,
        updatedAt: createdAt,
      })
    }
    if (rule.frequency === 'weekly') {
      cursor.setUTCDate(cursor.getUTCDate() + 7)
    } else {
      cursor.setUTCMonth(cursor.getUTCMonth() + step)
    }
  }
}

// A handful of expenses dated exactly "today" so the dashboard's Today KPI is never zero.
expenses.push(
  {
    id: nextId('exp-today'),
    date: iso(TODAY),
    amount: 1450,
    categoryId: 'cat-inventory',
    paymentMethodId: 'pm-upi',
    supplierId: 'sup-radhika',
    description: 'Morning grocery top-up',
    createdAt: timestamp(iso(TODAY)),
    updatedAt: timestamp(iso(TODAY)),
  },
  {
    id: nextId('exp-today'),
    date: iso(TODAY),
    amount: 320,
    categoryId: 'cat-transport',
    paymentMethodId: 'pm-cash',
    description: 'Delivery auto fare',
    createdAt: timestamp(iso(TODAY)),
    updatedAt: timestamp(iso(TODAY)),
  },
)

expenses.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))

export const mockExpenses: Expense[] = expenses
