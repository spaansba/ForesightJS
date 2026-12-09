---
"js.foresight": major
"js.foresight-devtools": patch
"@foresightjs/angular": patch
"@foresightjs/astro": patch
"@foresightjs/react": patch
"@foresightjs/svelte": patch
"@foresightjs/vue": patch
---

Rename and simplify the `ForesightManager` API:

- `ForesightManager.initialize(settings)` is deprecated in favor of `ForesightManager.instance.setSettings(settings)`. It now applies its settings on every call instead of silently ignoring them after the first.
- `ForesightManager.isInitiated` is removed
- `alterGlobalSettings` is renamed to `setSettings`
- `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
- `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.

Framework bindings and devtools are updated to the new API.
