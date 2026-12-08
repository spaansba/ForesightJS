import { untrack } from "svelte"
import type { ForesightHandle } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  handle: ForesightHandle,
  element: Element,
  options: ForesightOptionsInput
): void => {
  const getOptions = typeof options === "function" ? options : () => options

  untrack(() => {
    handle.setOptions(getOptions())
    handle.attach(element)
  })

  let initialized = false

  $effect.pre(() => {
    const next = getOptions()

    if (!initialized) {
      initialized = true

      return
    }

    untrack(() => handle.setOptions(next))
  })
}
