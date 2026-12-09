import { createMousePredictor } from "./MousePredictor"
import { createScrollPredictor } from "./ScrollPredictor"
import type { startTabPredictor } from "./TabPredictor"
import type { Predictor, PredictorContext } from "./types"
import { createPositionObserver } from "../helpers/createPositionObserver"
import type { TrajectoryPositions } from "../types/types"
import { areRectsEqual, getExpandedRect, isPointInRectangle } from "../helpers/rectAndHitSlop"

export const startDesktopPredictor = (ctx: PredictorContext): Predictor => {
  const trajectoryPositions: TrajectoryPositions = {
    currentPoint: { x: 0, y: 0 },
    predictedPoint: { x: 0, y: 0 },
  }
  const processMouseMovement = createMousePredictor(ctx, trajectoryPositions)
  const scrollPredictor = createScrollPredictor(ctx, trajectoryPositions)
  const abortController = new AbortController()
  let tabPredictor: ReturnType<typeof startTabPredictor> | undefined
  let hasPointer = false

  const positionObserver = createPositionObserver(entries => {
    const predictScroll = hasPointer && ctx.settings.enableScrollPrediction
    const checkHover = hasPointer && !ctx.settings.enableScrollPrediction

    for (const positionEntry of entries) {
      const entry = ctx.elements.get(positionEntry.target)

      if (!entry) {
        continue
      }

      const rect = positionEntry.boundingClientRect
      const isNowIntersecting = positionEntry.isIntersecting

      // Must run BEFORE the bounds update - scroll direction is
      // derived from the difference between the old and new originalRect.
      if (predictScroll) {
        scrollPredictor.predict(entry, rect)
      }

      // Bounds are updated BEFORE the state patch so state subscribers always
      // read fresh geometry.
      if (isNowIntersecting && !areRectsEqual(rect, entry.bounds.originalRect)) {
        ctx.updateElementBounds(entry, {
          originalRect: rect,
          expandedRect: getExpandedRect(rect, entry.state.hitSlop),
        })
      }

      if (entry.state.isIntersectingWithViewport !== isNowIntersecting) {
        ctx.updateElementState(entry, { isIntersectingWithViewport: isNowIntersecting })
      }

      if (
        checkHover &&
        entry.state.isIntersectingWithViewport &&
        isPointInRectangle(trajectoryPositions.currentPoint, entry.bounds.expandedRect)
      ) {
        ctx.callCallback(entry, { kind: "mouse", subType: "hover" })
      }
    }

    if (predictScroll) {
      scrollPredictor.endBatch()
    }
  })

  const listenForFirstTab = () =>
    document.addEventListener("keydown", handleFirstTab, {
      signal: abortController.signal,
      passive: true,
    })

  const handleFirstTab = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || !ctx.settings.enableTabPrediction) {
      return
    }

    document.removeEventListener("keydown", handleFirstTab)

    void import("./TabPredictor").then(
      ({ startTabPredictor }) => {
        if (abortController.signal.aborted) {
          return
        }

        tabPredictor = startTabPredictor(ctx, abortController.signal)

        const focused = document.activeElement
        if (
          ctx.settings.enableTabPrediction &&
          focused instanceof HTMLElement &&
          focused !== document.body
        ) {
          tabPredictor.predict(focused, e.shiftKey)
        }
      },
      () => {
        if (!abortController.signal.aborted) {
          listenForFirstTab()
        }
      }
    )
  }

  listenForFirstTab()

  return {
    observe: positionObserver.observe,
    unobserve: positionObserver.unobserve,
    stop: () => {
      abortController.abort()
      positionObserver.disconnect()
    },
    onPointerMove: e => {
      hasPointer = true
      processMouseMovement(e)
    },
    invalidateTabCache: () => tabPredictor?.invalidateCache(),
  }
}
