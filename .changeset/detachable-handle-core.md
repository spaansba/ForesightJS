---
"js.foresight": minor
"@foresightjs/react": patch
"@foresightjs/vue": patch
"@foresightjs/svelte": patch
"@foresightjs/angular": patch
---

Add a detachable `createForesightHandle(options)` helper to `js.foresight` (`attach`, `detach`, `setOptions`, `subscribe`, `getSnapshot`) with content-based `meta` deduplication, and simplify the React, Vue, Svelte, and Angular wrappers to build on it.
