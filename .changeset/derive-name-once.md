---
"js.foresight": patch
---

An omitted `name` is derived once per element instead of reading `textContent` again on every `setOptions`, so framework re-renders no longer walk the element's subtree.
