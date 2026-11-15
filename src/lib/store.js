import {
  STORAGE_KEY,
  createInitialState,
  gardenReducer,
  normalizeState,
  reconcile
} from './garden.js'
export const createGardenStore = (storage, clock = Date.now) => {
  let snapshot
  try {
    const saved = storage?.getItem(STORAGE_KEY)
    snapshot = saved
      ? reconcile(normalizeState(JSON.parse(saved), clock()), clock())
      : createInitialState(clock())
  } catch {
    snapshot = { ...createInitialState(clock(), true), storageError: 'read' }
  }
  if (!storage) snapshot = { ...snapshot, storageError: 'unavailable' }
  const listeners = new Set()
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    dispatch: (action) => {
      const next = gardenReducer(snapshot, action, clock())
      if (next === snapshot) return
      snapshot = { ...next, storageError: null }
      try {
        if (!storage) throw new Error('unavailable')
        storage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
      } catch {
        snapshot = { ...snapshot, storageError: 'write' }
      }
      listeners.forEach((listener) => listener())
    },
    sync: () => {
      try {
        const raw = storage?.getItem(STORAGE_KEY)
        if (!raw) return
        snapshot = reconcile(normalizeState(JSON.parse(raw), clock()), clock())
        listeners.forEach((listener) => listener())
      } catch {
        /* Keep the valid in-memory garden if another tab writes invalid data. */
      }
    },
    export: () =>
      JSON.stringify(
        { ...snapshot, exportedAt: new Date(clock()).toISOString() },
        null,
        2
      )
  }
}
let browserStorage
try {
  if (typeof window !== 'undefined') browserStorage = window.localStorage
} catch {
  /* Private browsing can disable storage. */
}
export const gardenStore = createGardenStore(browserStorage)
