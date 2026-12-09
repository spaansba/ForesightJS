---
"js.foresight": major
---

Rename and simplify the `ForesightManager` API:

- `ForesightManager.initialize(settings)` and `ForesightManager.isInitiated` are removed. Use `ForesightManager.instance.setSettings(settings)`. Settings passed after the first call are no longer silently ignored.
- `alterGlobalSettings` is renamed to `setSettings`
- `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
- `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.
