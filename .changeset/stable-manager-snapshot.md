---
"js.foresight": patch
---

`ForesightManager.getSnapshot()` returns the same object until settings, device strategy or connection state change, so it is safe to use with `useSyncExternalStore`.
