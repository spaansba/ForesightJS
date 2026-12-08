---
"js.foresight": patch
---

`alterGlobalSettings({ minimumConnectionType })` now re-evaluates `isLimitedConnection` for already registered elements instead of only affecting new registrations.
