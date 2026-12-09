import { DEV } from "esm-env"
import { untrack } from "svelte"
import type { Attachment } from "svelte/attachments"
import { createForesightRegistration } from "js.foresight"
import { attachForesight } from "./attachForesight.svelte.js"
import type { ForesightOptionsInput } from "./types.js"

// Tracks elements attached with a plain options object in dev mode:
// `false` = attached once, `true` = re-attached and already warned.
const plainAttachedElements = new WeakMap<Element, boolean>()

/**
 * Registers the element it is attached to: `{@attach foresight({ callback })}`.
 * Pass a getter (`foresight(() => options)`) to update reactive options in place.
 */
export const foresight =
  (options: ForesightOptionsInput): Attachment =>
  element => {
    if (DEV && typeof options !== "function") {
      const warned = plainAttachedElements.get(element)

      if (warned === false) {
        plainAttachedElements.set(element, true)
        console.warn(
          "[@foresightjs/svelte] foresight() re-attached to the same element with a plain options object, which re-registers and resets state. Pass a getter instead: foresight(() => options)."
        )
      } else if (warned === undefined) {
        plainAttachedElements.set(element, false)
      }
    }

    const handle = createForesightRegistration(
      untrack(() => (typeof options === "function" ? options() : options))
    )

    attachForesight(handle, element, options)

    return () => handle.unregister()
  }
