---
"@foresightjs/react": patch
---

`<Foresight as="...">` now honors React 19 ref cleanup functions: a consumer callback ref that returns a cleanup has it called on detach instead of being called with `null`.
