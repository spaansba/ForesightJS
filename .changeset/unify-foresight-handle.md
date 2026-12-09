---
"js.foresight": major
"js.foresight-devtools": patch
"@foresightjs/astro": major
"@foresightjs/react": patch
"@foresightjs/vue": patch
"@foresightjs/svelte": patch
"@foresightjs/angular": patch
---

- **Breaking:** Unify registration handles on `ForesightRegistration` (renamed from `ForesightHandle` / `createForesightHandle` → `ForesightRegistration` / `createForesightRegistration`). `ForesightManager.instance.register()` now returns `ForesightRegistration` (or `ForesightRegistration[]` for `NodeList`), removing `ForesightRegisterResult`.
- **Breaking:** Rename `attach` / `detach` to `register` / `unregister` on `ForesightRegistration` for consistent naming across the manager and registration APIs.
- **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `registration.setOptions(prev => ({ ...prev, ... }))`, and add `ForesightManager.instance.setElementEnabled(element, enabled)` for toggling enabled state externally (used by DevTools).
- **Breaking:** Remove the unused `manager?` parameter from `createForesightRegistration(options)`.
