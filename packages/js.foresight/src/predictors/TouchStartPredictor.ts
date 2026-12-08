import type { ForesightElement } from "../types/types"
import type { Predictor, PredictorContext } from "./types"

// Change pointerdown to touchstart once it is baseline https://developer.mozilla.org/en-US/docs/Web/API/Element/touchstart_event
export const startTouchStartPredictor = (ctx: PredictorContext): Predictor => {
  const abortController = new AbortController()

  const unobserve = (element: ForesightElement) => {
    if (element instanceof HTMLElement) {
      element.removeEventListener("pointerdown", handleTouchStart)
    }
  }

  const handleTouchStart = (e: PointerEvent) => {
    const element = e.currentTarget as ForesightElement
    const data = ctx.elements.get(element)

    if (data) {
      ctx.callCallback(data, { kind: "touch" })
      unobserve(element)
    }
  }

  return {
    observe: element => {
      if (element instanceof HTMLElement) {
        element.addEventListener("pointerdown", handleTouchStart, {
          signal: abortController.signal,
        })
      }
    },
    unobserve,
    stop: () => abortController.abort(),
  }
}
