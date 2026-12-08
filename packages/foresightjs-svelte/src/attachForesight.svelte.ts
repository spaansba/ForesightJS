import { untrack } from "svelte"
import { ForesightManager, type ForesightRegisterResult } from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

export const attachForesight = (
  element: Element,
  options: ForesightOptionsInput
): ForesightRegisterResult => {
  const getOptions = typeof options === "function" ? options : () => options
  const registration = untrack(() =>
    ForesightManager.instance.register({ ...getOptions(), element })
  )

  $effect.pre(() => {
    const next = getOptions()

    untrack(() => registration.setOptions(next))
  })

  return registration
}
