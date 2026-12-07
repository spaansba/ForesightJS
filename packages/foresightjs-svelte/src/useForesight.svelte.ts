import {
  createUnregisteredSnapshot,
  type ForesightElementState,
  type ForesightRegisterResult,
} from "js.foresight"
import { attachForesight } from "./attachForesight.svelte.js"
import type { ForesightOptionsInput, ForesightResult } from "./types.js"

const UNREGISTERED = createUnregisteredSnapshot(false)

/**
 * Registers one element and exposes its reactive state. Call during component
 * initialization, then `{@attach result.elementRef}` and read `result.state`.
 */
export const useForesight = (options: ForesightOptionsInput): ForesightResult => {
  let state = $state.raw<ForesightElementState>(UNREGISTERED)
  let current: ForesightRegisterResult | null = null

  return {
    get state() {
      return state
    },
    elementRef: element => {
      const registration = attachForesight(element, options)
      const sync = () => {
        if (current === registration) {
          state = registration.getSnapshot()
        }
      }

      current = registration
      sync()
      const unsubscribe = registration.subscribe(sync)

      return () => {
        unsubscribe()
        registration.unregister()

        if (current === registration) {
          current = null
          state = UNREGISTERED
        }
      }
    },
  }
}
