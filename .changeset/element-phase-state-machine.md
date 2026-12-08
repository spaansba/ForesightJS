---
"js.foresight": major
---

Element state has a new `phase` field (`"armed" | "running" | "fired"`) that replaces `isPredicted` and `isCallbackRunning`. `isActive` is now derived from `phase` and the eligibility flags, so the flags can no longer disagree.

Migration:

- `isPredicted` → `phase !== "armed"` (or `phase === "fired"` for "callback done")
- `isCallbackRunning` → `phase === "running"`
- `[data-predicted]` / `[data-callback-running]` → `[data-phase="fired"]` / `[data-phase="running"]`

Behavior changes: a callback disabled or detached mid-run stays `running` until it finishes, a fired element stays `fired` while disabled and re-arms when enabled, and `reactivate()` re-arms a fired element even while it is disabled, parked or on a limited connection.
