---
"js.foresight": patch
---

`setSettings` replaces the settings object instead of mutating it, so earlier `getSnapshot().settings` values and `managerSettingsChanged` payloads no longer change afterwards.
