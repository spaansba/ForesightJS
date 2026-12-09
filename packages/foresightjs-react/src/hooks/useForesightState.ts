"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import {
  UNREGISTERED_SNAPSHOT,
  type ForesightElementState,
  type ForesightRegistration,
} from "js.foresight"

type StateKey = keyof ForesightElementState

const STATE_KEYS = Object.keys(UNREGISTERED_SNAPSHOT) as readonly StateKey[]

type TrackedStore = {
  track: (key: StateKey) => void
  subscribe: (listener: () => void) => () => void
  syncSubscription: () => void
  getSnapshot: () => ForesightElementState
  getServerSnapshot: () => ForesightElementState
}

const createTrackedStore = (handle: ForesightRegistration): TrackedStore => {
  const tracked = new Set<StateKey>()
  let committed: ForesightElementState = handle.getSnapshot()
  let onStoreChange: (() => void) | null = null
  let unsubscribeHandle: (() => void) | null = null

  const ensureSubscribed = () => {
    if (onStoreChange && tracked.size > 0 && !unsubscribeHandle) {
      unsubscribeHandle = handle.subscribe(onStoreChange)
    }
  }

  const getSnapshot = (): ForesightElementState => {
    const latest = handle.getSnapshot()

    if (tracked.size > 0 && latest !== committed) {
      for (const key of tracked) {
        if (!Object.is(committed[key], latest[key])) {
          committed = latest
          break
        }
      }
    }

    return committed
  }

  return {
    track(key) {
      tracked.add(key)
    },

    subscribe(listener) {
      onStoreChange = listener
      ensureSubscribed()

      return () => {
        onStoreChange = null
        unsubscribeHandle?.()
        unsubscribeHandle = null
      }
    },

    syncSubscription() {
      ensureSubscribed()

      if (unsubscribeHandle && onStoreChange) {
        const prev = committed

        if (getSnapshot() !== prev) {
          onStoreChange()
        }
      }
    },

    getSnapshot,
    getServerSnapshot: handle.getSnapshot,
  }
}

/**
 * Subscribes to per-element state with tracked properties (matching TanStack
 * Query): never subscribes to the handle unless a state field is actually read,
 * and only triggers a re-render when a read field changes.
 */
export const useForesightState = <T extends object = Record<string, never>>(
  handle: ForesightRegistration,
  extra?: T
): T & ForesightElementState => {
  const [store] = useState(() => createTrackedStore(handle))

  useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)

  useEffect(() => {
    store.syncSubscription()
  })

  const live = handle.getSnapshot()
  const result = { ...extra } as T & ForesightElementState

  for (const key of STATE_KEYS) {
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get() {
        store.track(key)

        return live[key]
      },
    })
  }

  return result
}
