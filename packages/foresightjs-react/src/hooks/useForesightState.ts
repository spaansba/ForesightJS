"use client"

import { useSyncExternalStore } from "react"
import {
  createUnregisteredSnapshot,
  type ForesightElementState,
  type ForesightHandle,
} from "js.foresight"

const NOOP_SUBSCRIBE = () => () => {}
const INITIAL_SNAPSHOT = createUnregisteredSnapshot()
const GET_INITIAL_SNAPSHOT = () => INITIAL_SNAPSHOT

// Pass null to opt out of state-driven re-renders without breaking hook order.
export const useForesightState = (handle: ForesightHandle | null): ForesightElementState =>
  useSyncExternalStore<ForesightElementState>(
    handle?.subscribe ?? NOOP_SUBSCRIBE,
    handle?.getSnapshot ?? GET_INITIAL_SNAPSHOT,
    GET_INITIAL_SNAPSHOT
  )
