---
"js.foresight": major
"js.foresight-devtools": patch
"@foresightjs/astro": major
"@foresightjs/react": patch
"@foresightjs/vue": patch
"@foresightjs/svelte": patch
"@foresightjs/angular": patch
---

- **Breaking:** Unify registration handles on `ForesightHandle`. `ForesightManager.instance.register()` now returns `ForesightHandle` (or `ForesightHandle[]` for `NodeList`), removing `ForesightRegisterResult`.
- **Breaking:** Rename `ForesightHandle.attach` / `detach` to `register` / `unregister` for consistent naming across the manager and handle APIs.
- **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `handle.setOptions(prev => ({ ...prev, ... }))`, and add `ForesightManager.instance.setElementEnabled(element, enabled)` for toggling enabled state externally (used by DevTools).
- **Breaking:** Remove the unused `manager?` parameter from `createForesightHandle(options)`.
