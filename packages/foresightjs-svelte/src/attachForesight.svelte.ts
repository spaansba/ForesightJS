import { untrack } from "svelte"
import type { ForesightRegistration } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  handle: ForesightRegistration,
  element: Element,
  options: ForesightOptionsInput
): void => {
  const getOptions = typeof options === "function" ? options : () => options

  $effect.pre(() => {
    const next = getOptions()
    untrack(() => handle.setOptions(next))
  })

  untrack(() => handle.register(element))
}
