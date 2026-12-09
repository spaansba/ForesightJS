import { untrack } from "svelte"
import type { BindableForesightRegistration } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  handle: BindableForesightRegistration,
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
