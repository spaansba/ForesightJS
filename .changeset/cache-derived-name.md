---
"js.foresight": patch
---

`setOptions` without a `name` reuses the derived element name instead of re-reading the element's text on every call.
