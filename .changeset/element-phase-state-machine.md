---
"js.foresight": major
---

Element state is now one explicit state machine.

- `phase: "armed" | "running" | "succeeded" | "failed"` replaces `isPredicted`, `isCallbackRunning` and `status`. `isPredicted` → `phase !== "armed"`, `isCallbackRunning` → `phase === "running"`, `status === "error"` → `phase === "failed"`.
- `isActive` means "a hit fires the callback now": armed, registered, enabled, not parked and not on a limited connection. It is no longer `true` while the callback runs.
- `isLimitedConnection` moved from every element to `getManagerData.isLimitedConnection`. `createUnregisteredSnapshot()` no longer takes an argument.
- Toggling `enabled`, parking and connection changes never change `phase`. Re-enabling a finished element no longer re-arms it, call `reactivate()`. The `reactivateAfter` cooldown keeps running while an element is disabled or detached.
- `register()` returns a stable registration without the stale state spread: read state through `getSnapshot()`. It has a new `setOptions(options)` that replaces all options and does nothing once unregistered. `replaceElementOptions` is removed, and registering the same element again replaces its options and returns the same registration.
- Data attributes: `data-phase` replaces `data-predicted`, `data-callback-running` and `data-status`.
- `unregister()` defaults to reason `"apiCall"`, and the never-emitted `"disconnected"` reason is removed.
