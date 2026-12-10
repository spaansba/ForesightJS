---
"@foresightjs/react": minor
"@foresightjs/vue": minor
"@foresightjs/svelte": minor
---

`useForesight` now returns `reactivate`, which makes a settled element fire again without waiting for `reactivateAfter`. Useful when a reused element's target changes, like a pagination link whose `href` updates.
