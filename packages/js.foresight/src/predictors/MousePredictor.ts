import { lineSegmentIntersectsRect } from "../helpers/lineSegmentIntersectsRect"
import { createMouseHistory, predictNextMousePosition } from "../helpers/predictNextMousePosition"
import { isPointInRectangle } from "../helpers/rectAndHitSlop"
import type { MouseTrajectoryUpdateEvent, TrajectoryPositions } from "../types/types"
import type { PredictorContext } from "./types"

export const createMousePredictor = (
  ctx: PredictorContext,
  trajectoryPositions: TrajectoryPositions
) => {
  const history = createMouseHistory()
  const { currentPoint, predictedPoint } = trajectoryPositions

  // Pre-allocated event object to avoid creating a new object every frame (~60/sec)
  const mouseTrajectoryEvent: MouseTrajectoryUpdateEvent = {
    type: "mouseTrajectoryUpdate",
    predictionEnabled: false,
    trajectoryPositions,
  }

  return (e: MouseEvent): void => {
    const enablePrediction = ctx.settings.enableMousePrediction

    // Mutate existing point objects instead of creating new ones (perf optimization)
    currentPoint.x = e.clientX
    currentPoint.y = e.clientY

    if (enablePrediction) {
      predictNextMousePosition(
        currentPoint,
        e.timeStamp,
        history,
        ctx.settings.trajectoryPredictionTime,
        predictedPoint
      )
    } else {
      predictedPoint.x = currentPoint.x
      predictedPoint.y = currentPoint.y
    }

    for (const internal of ctx.scannableElements) {
      const expandedRect = internal.bounds.expandedRect

      // when enable mouse prediction is off, we only check if the mouse is physically hovering over the element
      if (!enablePrediction) {
        if (isPointInRectangle(currentPoint, expandedRect)) {
          ctx.callCallback(internal, { kind: "mouse", subType: "hover" })
        }
      } else if (lineSegmentIntersectsRect(currentPoint, predictedPoint, expandedRect)) {
        ctx.callCallback(internal, { kind: "mouse", subType: "trajectory" })
      }
    }

    if (ctx.hasListeners("mouseTrajectoryUpdate")) {
      mouseTrajectoryEvent.predictionEnabled = enablePrediction
      ctx.emit(mouseTrajectoryEvent)
    }
  }
}
