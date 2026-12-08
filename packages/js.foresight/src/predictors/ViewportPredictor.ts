import type { ForesightElement } from "../types/types"
import type { Predictor, PredictorContext } from "./types"

export const startViewportPredictor = (ctx: PredictorContext): Predictor => {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target as ForesightElement
      const data = entry.isIntersecting && ctx.elements.get(element)

      if (data) {
        ctx.callCallback(data, { kind: "viewport" })
        observer.unobserve(element)
      }
    }
  })

  return {
    observe: element => observer.observe(element),
    unobserve: element => observer.unobserve(element),
    stop: () => observer.disconnect(),
  }
}
