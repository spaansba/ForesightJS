import type { ForesightElement } from "../types/types"
import type { Predictor, PredictorContext } from "./types"

// Change pointerdown to touchstart once it is baseline https://developer.mozilla.org/en-US/docs/Web/API/Element/touchstart_event
export const startTouchStartPredictor = (ctx: PredictorContext): Predictor => {
  const abortController = new AbortController()

  const handleTouchStart = (e: Event) => {
    const data = ctx.elements.get(e.currentTarget as ForesightElement)
    if (data) {
      ctx.callCallback(data, { kind: "touch" })
    }
  }

  return {
    observe: element =>
      element.addEventListener("pointerdown", handleTouchStart, {
        signal: abortController.signal,
        once: true,
      }),
    unobserve: element => element.removeEventListener("pointerdown", handleTouchStart),
    stop: () => abortController.abort(),
  }
}
