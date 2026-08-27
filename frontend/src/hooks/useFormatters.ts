import { useCallback } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useSettingsStore } from '@/store/settingsStore'
import { CURRENCY_SYMBOLS, formatCurrency, formatDate, formatDateFriendly, formatNumber } from '@/utils/format'

export function useFormatters() {
  const { locale, currency, dateFormat } = useSettingsStore(
    useShallow((s) => ({
      locale: s.locale,
      currency: s.currency,
      dateFormat: s.dateFormat,
    })),
  )

  const currencyFmt = useCallback((amount: number) => formatCurrency(amount, { locale, currency }), [locale, currency])
  const numberFmt = useCallback((value: number) => formatNumber(value, { locale }), [locale])
  const dateFmt = useCallback((iso: string) => formatDate(iso, { dateFormat }), [dateFormat])
  const dateFriendlyFmt = useCallback((iso: string) => formatDateFriendly(iso, { dateFormat }), [dateFormat])

  return {
    formatCurrency: currencyFmt,
    formatNumber: numberFmt,
    formatDate: dateFmt,
    formatDateFriendly: dateFriendlyFmt,
    currencySymbol: CURRENCY_SYMBOLS[currency],
  }
}
