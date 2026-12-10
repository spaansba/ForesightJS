import { createEffect, onSettled } from "solid-js"
import { createForesightRegistration } from "js.foresight"
import type { ForesightOptionsInput, ForesightRef } from "./types.js"

export const createRegistration = (options: ForesightOptionsInput) => {
  const read = typeof options === "function" ? options : () => options
  const handle = createForesightRegistration({ callback: () => {} })
  let current: Element | undefined

  createEffect(read, next => handle.setOptions(next), { defer: true })

  const ref = (): ForesightRef => {
    let element: Element | undefined

    onSettled(() => {
      if (!element) {
        return
      }

      current = element
      handle.setOptions(read())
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
