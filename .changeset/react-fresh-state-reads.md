---
"@foresightjs/react": patch
---

`useForesight` state fields read outside render (e.g. in event handlers) now return the latest element state instead of the value from the last render.
