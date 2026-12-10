---
"js.foresight": major
---

Remove `registeredElements` from `ForesightManagerData` (`getSnapshot()` and the `managerSettingsChanged` event). The snapshot does not change when elements register or unregister, so it could not reflect them. Use `ForesightManager.instance.registeredElements` instead.
