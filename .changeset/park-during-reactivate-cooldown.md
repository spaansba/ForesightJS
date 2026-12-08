---
"js.foresight": patch
---

Keep the DOM observer alive while an element waits on `reactivateAfter`, so an element detached during its cooldown is parked instead of reactivating and firing while detached.
