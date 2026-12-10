---
"js.foresight": patch
---

`deviceStrategyChanged` now fires after the manager switches strategy, so `getSnapshot()` inside a listener returns the new `currentDeviceStrategy`.
