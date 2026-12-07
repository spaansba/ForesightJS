import { untrack } from "svelte"
import { ForesightManager, type ForesightRegisterResult } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  element: Element,
  options: ForesightOptionsInput
): ForesightRegisterResult => {
  const getOptions = typeof options === "function" ? options : () => options
  const manager = ForesightManager.instance
  let registration: ForesightRegisterResult | undefined

  $effect.pre(() => {
    const next = getOptions()

    untrack(() => {
      if (!registration) {
        registration = manager.register({ ...next, element })
      } else if (manager.registeredElements.has(element)) {
        manager.replaceElementOptions(element, next)
      }
    })
  })

  return registration!
}
