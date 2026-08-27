import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Syncs a single URL search param with component state so filters/selectors are shareable and survive reloads. */
export function useUrlState<T extends string>(key: string, defaultValue: T): [T, (value: T) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const value = (searchParams.get(key) as T | null) ?? defaultValue

  const setValue = useCallback(
    (next: T) => {
      setSearchParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          if (next === defaultValue) {
            updated.delete(key)
          } else {
            updated.set(key, next)
          }
          return updated
        },
        { replace: true },
      )
    },
    [key, defaultValue, setSearchParams],
  )

  return [value, setValue]
}
