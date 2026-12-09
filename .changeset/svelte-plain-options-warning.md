---
"@foresightjs/svelte": patch
---

Log a dev-mode warning when `foresight()` is re-attached to the same element with a plain options object instead of a getter, guiding callers to `foresight(() => options)` to avoid re-registering and resetting state.
