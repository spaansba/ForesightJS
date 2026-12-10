import { tabbable, type FocusableElement } from "tabbable"
import { getFocusedElementIndex } from "../helpers/getFocusedElementIndex"
import type { PredictorContext } from "./types"

export const startTabPredictor = (ctx: PredictorContext, signal: AbortSignal) => {
  let lastKeyDown: KeyboardEvent | null = null
  // tabbable uses element.getBoundingClientRect under the hood, to avoid a lot of computations we cache its values
  let cache: { elements: FocusableElement[]; focusedIndex: number } | null = null

  const locate = (target: HTMLElement, isReversed: boolean) => {
    if (cache) {
      const focusedIndex = getFocusedElementIndex(
        isReversed,
        cache.focusedIndex,
        cache.elements,
        target
      )
      if (focusedIndex !== -1) {
        return { elements: cache.elements, focusedIndex }
      }
    }

    const elements = tabbable(document.documentElement)
    const focusedIndex = elements.indexOf(target)

    return focusedIndex === -1 ? null : { elements, focusedIndex }
  }

  const predict = (target: HTMLElement, isReversed: boolean): void => {
    cache = locate(target, isReversed)
    if (!cache) {
      return
    }

    const { elements, focusedIndex } = cache

    const subType = isReversed ? "reverse" : "forwards"

    for (let i = 0; i <= ctx.settings.tabOffset; i++) {
      const element = elements[isReversed ? focusedIndex - i : focusedIndex + i]

      if (!(element instanceof Element)) {
        continue
      }

      const entry = ctx.elements.get(element)
      if (entry) {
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
      cache = null
    },
  }
}
