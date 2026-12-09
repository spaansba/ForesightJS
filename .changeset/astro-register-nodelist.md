---
"@foresightjs/astro": patch
---

`registerForesight` passes the selector's `NodeList` straight to core `register` instead of copying it into an array first.
