---
"@foresightjs/angular": patch
---

Run `ForesightManager` registration, option updates, unregistration, and event subscription inside `NgZone.runOutsideAngular()` so global pointermove listeners, `requestAnimationFrame` loops, and timers do not trigger 60 Hz change detection or keep `NgZone.isStable` false in Zone.js apps.
