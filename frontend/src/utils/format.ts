import { format as formatDateFns, isToday, isYesterday, parseISO } from 'date-fns'

export type CurrencyCode = 'INR' | 'USD'

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
}

export interface FormatOptions {
  locale: string
  currency: CurrencyCode
  dateFormat: string
}

export const DEFAULT_FORMAT_OPTIONS: FormatOptions = {
  locale: 'en-IN',
  currency: 'INR',
  dateFormat: 'dd MMM yyyy',
}

export function formatCurrency(
  amount: number,
  options: Partial<FormatOptions> = {},
): string {
  const { locale, currency } = { ...DEFAULT_FORMAT_OPTIONS, ...options }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

export function formatNumber(value: number, options: Partial<FormatOptions> = {}): string {
  const { locale } = { ...DEFAULT_FORMAT_OPTIONS, ...options }
  return new Intl.NumberFormat(locale).format(value)
}

export function formatPercent(value: number, fractionDigits = 0): string {
  return `${value.toFixed(fractionDigits)}%`
}

export function formatDate(
  isoDate: string,
  options: Partial<FormatOptions> = {},
): string {
  const { dateFormat } = { ...DEFAULT_FORMAT_OPTIONS, ...options }
  try {
    return formatDateFns(parseISO(isoDate), dateFormat)
  } catch {
    return isoDate
  }
}

export function formatDateFriendly(isoDate: string, options: Partial<FormatOptions> = {}): string {
  const date = parseISO(isoDate)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return formatDate(isoDate, options)
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function toInputDate(isoDate: string): string {
  return isoDate.slice(0, 10)
}
