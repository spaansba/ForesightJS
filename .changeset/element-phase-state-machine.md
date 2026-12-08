---
"js.foresight": minor
---

Element state now has a `phase` (`"armed" | "running" | "fired"`). `isActive`, `isPredicted` and `isCallbackRunning` are derived from it, so they can no longer disagree. A callback that is disabled or detached mid-run now keeps `isCallbackRunning: true` until it actually finishes, and a fired element keeps `isPredicted` while disabled.
