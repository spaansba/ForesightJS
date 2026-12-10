import { createEffect, onSettled } from "solid-js"
import { createForesightRegistration } from "js.foresight"
import type { ForesightOptionsInput, ForesightRef } from "./types.js"

export const createRegistration = (options: ForesightOptionsInput) => {
  const handle = createForesightRegistration(
    typeof options === "function" ? { callback: () => {} } : options
  )
  let current: Element | undefined

  if (typeof options === "function") {
    createEffect(options, next => handle.setOptions(next))
  }

  const ref = (): ForesightRef => {
    let element: Element | undefined

    onSettled(() => {
      if (!element) {
        return
      }

      current = element
      handle.register(element)

      return () => {
        if (current === element) {
          current = undefined
          handle.unregister()
        }
      }
    })

    return next => {
      element = next
    }
  }

  return { handle, ref }
}
