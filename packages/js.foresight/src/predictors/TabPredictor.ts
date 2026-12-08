import { tabbable, type FocusableElement } from "tabbable"
import { getFocusedElementIndex } from "../helpers/getFocusedElementIndex"
import type { PredictorContext } from "./types"

export const startTabPredictor = (ctx: PredictorContext, signal: AbortSignal) => {
  let lastKeyDown: KeyboardEvent | null = null
  let tabbableElementsCache: FocusableElement[] = []
  let lastFocusedIndex: number | null = null

  const predict = (target: HTMLElement, isReversed: boolean): void => {
    // tabbable uses element.getBoundingClientRect under the hood, to avoid a lot of computations we cache its values
    if (!tabbableElementsCache.length || lastFocusedIndex === -1) {
      tabbableElementsCache = tabbable(document.documentElement)
    }

    const currentIndex = getFocusedElementIndex(
      isReversed,
      lastFocusedIndex,
      tabbableElementsCache,
      target
    )
    lastFocusedIndex = currentIndex

    const subType = isReversed ? "reverse" : "forwards"

    for (let i = 0; i <= ctx.settings.tabOffset; i++) {
      const element = tabbableElementsCache[isReversed ? currentIndex - i : currentIndex + i]

      if (!(element instanceof Element)) {
        continue
      }

      const entry = ctx.elements.get(element)
      if (entry && !entry.state.isPredicted && entry.state.isActive) {
        ctx.callCallback(entry, { kind: "tab", subType })
      }
    }
  }

  // We store the last key for the focusin event, meaning we know if the user is tabbing around the page.
  // We dont use keydown for the full event because of 2 main reasons:
  // 1: keydown e.target returns the target on which the keydown is pressed (meaning we dont know which target got the focus)
  // 2: keyup does return the correct e.target however when holding tab the event doesnt repeat (keydown does)
  document.addEventListener(
    "keydown",
    e => {
      if (e.key === "Tab") {
        lastKeyDown = e
      }
    },
    { signal, passive: true }
  )

  document.addEventListener(
    "focusin",
    e => {
      if (!lastKeyDown || !(e.target instanceof HTMLElement)) {
        return
      }

      const isReversed = lastKeyDown.shiftKey
      lastKeyDown = null

      if (ctx.settings.enableTabPrediction) {
        predict(e.target, isReversed)
      }
    },
    { signal, passive: true }
  )

  return {
    predict,
    invalidateCache: () => {
      tabbableElementsCache = []
      lastFocusedIndex = null
    },
  }
}
