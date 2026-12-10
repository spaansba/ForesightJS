---
"js.foresight": patch
---

`createForesightRegistration` no longer polls the manager to detect an external unregister. The manager now pushes state changes and release (displacement or unregister from anywhere) to the owning registration, so a bound registration always reflects the manager without lazy reconciliation.
