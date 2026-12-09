---
"@foresightjs/react": patch
---

Elements stay registered under React 18 `StrictMode`. The simulated effect remount unregistered the element, and React 18 never re-attaches the ref to register it again.
