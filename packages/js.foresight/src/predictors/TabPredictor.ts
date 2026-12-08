import { tabbable, type FocusableElement } from "tabbable"
import { getFocusedElementIndex } from "../helpers/getFocusedElementIndex"
import { BaseForesightModule } from "../core/BaseForesightModule"

/**
 * Manages the prediction of user intent based on Tab key navigation.
 *
 * This class is a specialist module controlled by the ForesightManager.
 * Its responsibilities are:
 * - Listening for `keydown` and `focusin` events to detect tabbing.
 * - Caching the list of tabbable elements on the page for performance.
 * - Invalidating the cache when the DOM changes.
 * - Predicting which registered elements the user is about to focus.
 * - Calling a provided callback when a prediction is made.
 */
export class TabPredictor extends BaseForesightModule {
  // Internal state for tab prediction
  private pendingTabShift: boolean | null = null
  private tabbableElementsCache: FocusableElement[] = []
  private lastFocusedIndex: number | null = null

  public invalidateCache() {
    this.tabbableElementsCache = []
    this.lastFocusedIndex = null
  }

  protected onConnect(): void {
    if (typeof document === "undefined") {
      return
    }

    document.addEventListener("keydown", this.handleKeyDown, {
      signal: this.abortController.signal,
      passive: true,
    })

    document.addEventListener("focusin", this.handleFocusIn, {
      signal: this.abortController.signal,
      passive: true,
    })
  }

  protected onDisconnect(): void {
    this.tabbableElementsCache = []
    this.lastFocusedIndex = null
    this.pendingTabShift = null
  }

  public setPendingTab(isReversed: boolean): void {
    this.pendingTabShift = isReversed
  }

  // We store the Tab direction for the focusin event, meaning we know if the user is tabbing around the page.
  // We dont use handleKeyDown for the full event because of 2 main reasons:
  // 1: handleKeyDown e.target returns the target on which the keydown is pressed (meaning we dont know which target got the focus)
  // 2: handleKeyUp does return the correct e.target however when holding tab the event doesnt repeat (handleKeyDown does)
  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Tab") {
      this.pendingTabShift = e.shiftKey
    }
  }

  private handleFocusIn = (e: FocusEvent) => {
    if (this.pendingTabShift === null || !(e.target instanceof HTMLElement)) {
      return
    }

    const isReversed = this.pendingTabShift
    this.pendingTabShift = null

    this.predictForFocusedElement(e.target, isReversed)
  }

  public predictForFocusedElement(target: HTMLElement, isReversed: boolean): void {
    this.ensureTabbableCache()

    const currentIndex = getFocusedElementIndex(
      isReversed,
      this.lastFocusedIndex,
      this.tabbableElementsCache,
      target
    )
    this.lastFocusedIndex = currentIndex

    this.predictUpcomingTabs(currentIndex, isReversed)
  }

  private ensureTabbableCache(): void {
    // tabbable uses element.GetBoundingClientRect under the hood, to avoid alot of computations we cache its values
    if (this.tabbableElementsCache.length && this.lastFocusedIndex !== -1) {
      return
    }

    this.tabbableElementsCache = tabbable(document.documentElement)
  }

  private predictUpcomingTabs(currentIndex: number, isReversed: boolean): void {
    const tabOffset = this.deps.settings.tabOffset
    const subType = isReversed ? "reverse" : "forwards"

    for (let i = 0; i <= tabOffset; i++) {
      const elementIndex = isReversed ? currentIndex - i : currentIndex + i
      const element = this.tabbableElementsCache[elementIndex]

      if (!(element instanceof Element)) {
        continue
      }

      const entry = this.deps.elements.get(element)
      if (entry && !entry.state.isPredicted && entry.state.isActive) {
        this.deps.callCallback(entry, { kind: "tab", subType })
      }
    }
  }
}
