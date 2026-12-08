import { getScrollDirection } from "../helpers/getScrollDirection"
import { lineSegmentIntersectsRect } from "../helpers/lineSegmentIntersectsRect"
import { predictNextScrollPosition } from "../helpers/predictNextScrollPosition"
import type {
  ForesightElementInternal,
  Point,
  ScrollDirection,
  ScrollTrajectoryUpdateEvent,
  TrajectoryPositions,
} from "../types/types"
import type { PredictorContext } from "./types"

export const createScrollPredictor = (
  ctx: PredictorContext,
  { currentPoint }: Readonly<TrajectoryPositions>
) => {
  // Reused across the batch to avoid allocating a point per scroll change
  const predictedScrollPoint: Point = { x: 0, y: 0 }
  let hasPredictedScrollPoint = false
  let scrollDirection: Exclude<ScrollDirection, "none"> | null = null

  // Pre-allocated event object to avoid creating a new object every scroll frame
  const scrollTrajectoryEvent: ScrollTrajectoryUpdateEvent = {
    type: "scrollTrajectoryUpdate",
    currentPoint,
    predictedPoint: predictedScrollPoint,
    scrollDirection: "none",
  }

  return {
    predict(entry: ForesightElementInternal, newRect: DOMRect): void {
      const state = entry.state
      if (!state.isIntersectingWithViewport || state.isPredicted || !state.isActive) {
        return
      }

      // ONCE per position-change batch we lock in a real scroll direction.
      // A "none" element (e.g. position:fixed) does not move, so we must keep
      // probing later elements instead of caching "none" for the whole batch.
      // entry.bounds still holds the PRE-scroll rect here - the desktop predictor only
      // updates bounds after this runs (see handlePositionChange ordering).
      if (!scrollDirection) {
        const direction = getScrollDirection(entry.bounds.originalRect, newRect)
        if (direction === "none") {
          return
        }

        scrollDirection = direction
      }

      // ONCE per position-change batch we decide the predicted scroll point
      if (!hasPredictedScrollPoint) {
        predictNextScrollPosition(
          currentPoint,
          scrollDirection,
          ctx.settings.scrollMargin,
          predictedScrollPoint
        )
        hasPredictedScrollPoint = true
      }

      if (
        lineSegmentIntersectsRect(currentPoint, predictedScrollPoint, entry.bounds.expandedRect)
      ) {
        ctx.callCallback(entry, { kind: "scroll", subType: scrollDirection })
      }
    },

    endBatch(): void {
      if (
        scrollDirection &&
        hasPredictedScrollPoint &&
        ctx.hasListeners("scrollTrajectoryUpdate")
      ) {
        scrollTrajectoryEvent.scrollDirection = scrollDirection
        ctx.emit(scrollTrajectoryEvent)
      }

      scrollDirection = null
      hasPredictedScrollPoint = false
    },
  }
}
