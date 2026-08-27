import { generateId } from '@/utils/id'
import { MockApiError, simulateNetwork } from './mockConfig'

interface Identifiable {
  id: string
}

/**
 * Wraps an in-memory array as an async CRUD service with the same shape a
 * real REST client would expose (list/get/create/update/remove, all
 * Promise-based). Swapping to a real API later means rewriting this file's
 * internals only — callers (hooks/components) never change.
 */
export function createCrudService<T extends Identifiable>(idPrefix: string, seed: T[]) {
  const store: T[] = [...seed]

  return {
    async list(): Promise<T[]> {
      return simulateNetwork(() => [...store])
    },
    async get(id: string): Promise<T> {
      return simulateNetwork(() => {
        const found = store.find((item) => item.id === id)
        if (!found) throw new MockApiError(`Record ${id} was not found.`, 'NOT_FOUND')
        return found
      })
    },
    async create(dto: Omit<T, 'id'>): Promise<T> {
      return simulateNetwork(() => {
        const record = { ...dto, id: generateId(idPrefix) } as T
        store.unshift(record)
        return record
      })
    },
    async update(id: string, dto: Partial<Omit<T, 'id'>>): Promise<T> {
      return simulateNetwork(() => {
        const index = store.findIndex((item) => item.id === id)
        if (index === -1) throw new MockApiError(`Record ${id} was not found.`, 'NOT_FOUND')
        const current = store[index] as T
        const updated = { ...current, ...dto } as T
        store[index] = updated
        return updated
      })
    },
    async remove(id: string): Promise<void> {
      return simulateNetwork(() => {
        const index = store.findIndex((item) => item.id === id)
        if (index === -1) throw new MockApiError(`Record ${id} was not found.`, 'NOT_FOUND')
        store.splice(index, 1)
      })
    },
    /** Synchronous snapshot for other services that need to compute aggregates without a round trip. */
    snapshot(): T[] {
      return [...store]
    },
  }
}
