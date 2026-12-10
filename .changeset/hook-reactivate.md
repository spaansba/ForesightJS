---
"@foresightjs/react": minor
"@foresightjs/vue": minor
"@foresightjs/svelte": minor
"@foresightjs/angular": minor
---

`useForesight` (React, Vue, Svelte) and `ForesightService.register` (Angular) now return `reactivate`, which makes a settled element fire again without waiting for `reactivateAfter`. Useful when a reused element's target changes, like a pagination link whose `href` updates.
