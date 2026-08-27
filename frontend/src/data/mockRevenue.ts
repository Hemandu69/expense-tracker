import type { Revenue } from '@/types'
import { createSeededRandom, pick, randomInt } from './seedRandom'

const random = createSeededRandom(7)

const PERIOD_START = new Date('2026-04-01T00:00:00.000Z')
const TODAY = new Date('2026-08-27T00:00:00.000Z')

function iso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function timestamp(dateIso: string): string {
  return `${dateIso}T${String(randomInt(random, 9, 20)).padStart(2, '0')}:00:00.000Z`
}

const SOURCES: { source: string; descriptions: string[]; min: number; max: number }[] = [
  {
    source: 'In-store sales',
    descriptions: ['Daily counter sales', 'Weekend sales settlement'],
    min: 8000,
    max: 32000,
  },
  {
    source: 'Online orders',
    descriptions: ['Online order payout', 'Delivery-app settlement'],
    min: 2000,
    max: 14000,
  },
  {
    source: 'Wholesale orders',
    descriptions: ['Bulk order — local vendor', 'Bulk order — restaurant client'],
    min: 5000,
    max: 25000,
  },
  {
    source: 'Other income',
    descriptions: ['Scrap/cardboard sale', 'Referral commission'],
    min: 300,
    max: 2500,
  },
]

let counter = 0
function nextId(): string {
  counter += 1
  return `rev-${counter}`
}

function randomDateInRange(start: Date, end: Date): Date {
  const startMs = start.getTime()
  const endMs = end.getTime()
  return new Date(startMs + random() * (endMs - startMs))
}

const revenue: Revenue[] = []

for (let i = 0; i < 24; i++) {
  const entry = pick(random, SOURCES)
  const date = randomDateInRange(PERIOD_START, TODAY)
  const dateIso = iso(date)
  const createdAt = timestamp(dateIso)
  revenue.push({
    id: nextId(),
    date: dateIso,
    amount: randomInt(random, entry.min, entry.max),
    source: entry.source,
    description: pick(random, entry.descriptions),
    notes: random() < 0.15 ? 'Reconciled with bank statement.' : undefined,
    createdAt,
    updatedAt: createdAt,
  })
}

// A settlement dated exactly "today" so the dashboard reflects live activity.
revenue.push({
  id: nextId(),
  date: iso(TODAY),
  amount: 9400,
  source: 'In-store sales',
  description: 'Morning counter sales',
  createdAt: timestamp(iso(TODAY)),
  updatedAt: timestamp(iso(TODAY)),
})

revenue.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))

export const mockRevenue: Revenue[] = revenue
