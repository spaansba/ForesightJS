import { untrack } from "svelte"
import { createForesightHandle, type ForesightElementState } from "js.foresight"
import { attachForesight } from "./attachForesight.svelte.js"
import type { ForesightOptionsInput, ForesightResult } from "./types.js"

/**
 * Registers one element and exposes its reactive state. Call during component
 * initialization, then `{@attach result.attach}` and read `result.state`.
 */
export const useForesight = (options: ForesightOptionsInput): ForesightResult => {
  const handle = createForesightHandle(
    untrack(() => (typeof options === "function" ? options() : options))
  )
  let state = $state.raw<ForesightElementState>(handle.getSnapshot())

  return {
    get state() {
      return state
    },
    attach: element => {
      const unsubscribe = handle.subscribe(() => {
        state = handle.getSnapshot()
      })

      attachForesight(handle, element, options)

      return () => {
        handle.detach(element)
        unsubscribe()
      }
    },
  }
}
