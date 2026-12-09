---
"@foresightjs/angular": patch
---

Skip `NgZone.run()` for signal state writes on Angular 18+, where the hybrid change-detection scheduler already handles out-of-zone signal updates, while keeping `NgZone.run()` on Angular 17.
