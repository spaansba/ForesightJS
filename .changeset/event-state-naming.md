---
"js.foresight": major
"js.foresight-devtools": patch
---

Align event field names with element state:

- `callbackCompleted`: `elapsed` → `durationMs`, `errorMessage` → `error`
- `mouseTrajectoryUpdate`: `trajectoryPositions.currentPoint` / `trajectoryPositions.predictedPoint` → flat `currentPoint` / `predictedPoint`, matching `scrollTrajectoryUpdate`
