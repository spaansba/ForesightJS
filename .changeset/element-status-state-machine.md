---
"js.foresight": major
"js.foresight-devtools": major
"@foresightjs/react": major
"@foresightjs/vue": major
"@foresightjs/svelte": major
"@foresightjs/angular": major
---

Element state is now one explicit state machine.

- `status` is now the lifecycle: `"idle" | "running" | "succeeded" | "failed"`. It replaces `isPredicted`, `isCallbackRunning` and the old `"success" | "error"` result. `isPredicted` → `status !== "idle"`, `isCallbackRunning` → `status === "running"`, old `status === "error"` → `status === "failed"`. The `callbackCompleted` event's `status` uses `"succeeded" | "failed"` too.
- `isActive` means "a hit fires the callback now": idle, registered, enabled, not parked and not on a limited connection. It is no longer `true` while the callback runs.
- `isLimitedConnection` moved from every element to `getManagerData.isLimitedConnection`. `createUnregisteredSnapshot()` no longer takes an argument.
- Toggling `enabled`, parking and connection changes never change `status`. Re-enabling a finished element no longer resets it to `idle`, call `reactivate()`. The `reactivateAfter` cooldown keeps running while an element is disabled or detached.
- `register()` returns a stable registration without the stale state spread: read state through `getSnapshot()`. It has a new `setOptions(options)` that replaces all options and does nothing once unregistered. `replaceElementOptions` is removed, and registering the same element again replaces its options and returns the same registration.
- Data attributes: `data-status="idle|running|succeeded|failed"` replaces `data-predicted` and `data-callback-running`.
- `unregister()` defaults to reason `"apiCall"`, and the never-emitted `"disconnected"` reason is removed.
