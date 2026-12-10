---
"@foresightjs/react": patch
---

Internal: the tracked state store models its subscription as an explicit `detached | waiting | attached` state instead of three loosely coupled variables. Once attached, effects no longer re-diff the snapshot on every render.
