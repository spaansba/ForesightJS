import { untrack } from "svelte"
import { ForesightManager, type ForesightRegisterResult } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  element: Element,
  options: ForesightOptionsInput
): ForesightRegisterResult => {
  const getOptions = typeof options === "function" ? options : () => options
  const manager = ForesightManager.instance
  const registration = manager.register({ ...untrack(getOptions), element })

  let initial = true
  $effect(() => {
    const next = getOptions()

    if (!initial && manager.registeredElements.has(element)) {
      manager.replaceElementOptions(element, next)
    }

    initial = false
  })

  return registration
}
