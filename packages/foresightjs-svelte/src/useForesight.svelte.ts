import { untrack } from "svelte"
import { createSubscriber } from "svelte/reactivity"
import { createForesightRegistration } from "js.foresight"
import { attachForesight } from "./attachForesight.svelte.js"
import type { ForesightOptionsInput, ForesightResult } from "./types.js"

/**
 * Registers one element and exposes its reactive state. Call during component
 * initialization, then `{@attach result.attach}` and read `result.state`.
 */
export const useForesight = (options: ForesightOptionsInput): ForesightResult => {
  const handle = createForesightRegistration(
    untrack(() => (typeof options === "function" ? options() : options))
  )
  const subscribe = createSubscriber(update => handle.subscribe(update))

  return {
    get state() {
      subscribe()

      return handle.getSnapshot()
    },

    attach: element => {
      attachForesight(handle, element, options)

      return () => handle.unregister(element)
    },
  }
}
