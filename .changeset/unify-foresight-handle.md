---
"js.foresight": major
"js.foresight-devtools": patch
"@foresightjs/astro": patch
---

- **Breaking:** `ForesightManager.instance.register()` now returns `ForesightRegistration` (or `ForesightRegistration[]` for `NodeList`), removing `ForesightRegisterResult`. After `unregister()`, `getSnapshot()` now returns the shared `UNREGISTERED_SNAPSHOT` instead of the element's last state.
- **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `registration.setOptions(prev => ({ ...prev, ... }))`.
