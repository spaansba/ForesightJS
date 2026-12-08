---
"js.foresight": minor
"@foresightjs/react": patch
"@foresightjs/vue": patch
"@foresightjs/svelte": patch
"@foresightjs/angular": patch
---

Add a detachable `createForesightHandle(options, manager?)` helper (`attach`, `detach`, `setOptions` with functional updater support, `reactivate`, `subscribe`, `getSnapshot`), a typed `foresightOptions()` helper, and a shared frozen `UNREGISTERED_SNAPSHOT` to `js.foresight` with content-based `meta` deduplication. Simplify the React, Vue, Svelte, and Angular wrappers to build on it, and add TanStack-style tracked-property subscriptions to `@foresightjs/react` so components only re-render when state fields they actually read change.
