---
"js.foresight": patch
---

Changing `defaultHitSlop` now applies to already registered elements that have no `hitSlop` of their own. Before, they kept the default from when they registered.
