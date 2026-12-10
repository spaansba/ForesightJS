"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import {
  UNREGISTERED_SNAPSHOT,
  type ForesightElementState,
  type ForesightRegistration,
} from "js.foresight"

type StateKey = keyof ForesightElementState

const STATE_KEYS = Object.keys(UNREGISTERED_SNAPSHOT) as readonly StateKey[]

type Subscription =
  | { status: "detached" }
  | { status: "waiting"; notify: () => void }
  | { status: "attached"; unsubscribe: () => void }

const createTrackedStore = (handle: ForesightRegistration) => {
  const tracked = new Set<StateKey>()
  let committed: ForesightElementState = handle.getSnapshot()
  let subscription: Subscription = { status: "detached" }

  const attach = (notify: () => void) => {
    subscription = { status: "attached", unsubscribe: handle.subscribe(notify) }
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
    track: (key: StateKey) => {
      tracked.add(key)
    },

    subscribe: (notify: () => void) => {
      if (tracked.size > 0) {
        attach(notify)
      } else {
        subscription = { status: "waiting", notify }
      }

      return () => {
        if (subscription.status === "attached") {
          subscription.unsubscribe()
        }

        subscription = { status: "detached" }
      }
    },

    attachIfTracked: () => {
      if (subscription.status !== "waiting" || tracked.size === 0) {
        return
      }

      const { notify } = subscription
      attach(notify)
      notify()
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
    store.attachIfTracked()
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
