import type { FocusableElement } from "tabbable"

/**
 * Finds the index of a focused element within a cache of tabbable elements.
 * It uses a predictive search for O(1) performance in the common case of
 * sequential tabbing, and falls back to a linear search O(n) if the
 * prediction fails.
 *
 * @param isReversed - True if the user is tabbing backward (Shift+Tab).
 * @param lastFocusedIndex - The index of the previously focused element.
 * @param tabbableElementsCache - The array of all tabbable elements.
 * @param targetElement - The new HTML element that has received focus.
 * @returns The index of the targetElement in the cache, or -1 if not found.
 */
export const getFocusedElementIndex = (
  isReversed: boolean,
  lastFocusedIndex: number,
  tabbableElementsCache: FocusableElement[],
  targetElement: HTMLElement
): number => {
  const predictedIndex = isReversed ? lastFocusedIndex - 1 : lastFocusedIndex + 1

  if (tabbableElementsCache[predictedIndex] === targetElement) {
    return predictedIndex
  }

  return tabbableElementsCache.indexOf(targetElement)
}
