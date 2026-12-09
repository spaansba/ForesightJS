---
"js.foresight": major
"@foresightjs/react": major
"@foresightjs/vue": major
"@foresightjs/svelte": major
"@foresightjs/angular": major
"@foresightjs/astro": patch
---

- Add an SSR-safe `createForesightRegistration(options)` helper (`register`, `unregister`, `setOptions` with functional updater support, `reactivate`, `subscribe`, `getSnapshot`) and a shared frozen `UNREGISTERED_SNAPSHOT` to `js.foresight` with content-based `meta` deduplication.
- **Breaking:** Rename `ForesightRegisterOptionsWithoutElement` to `ForesightOptions` in `js.foresight` and re-export it directly across the framework packages.
- Simplify the React, Vue, Svelte, and Angular wrappers to build on `createForesightRegistration`, and add TanStack-style tracked-property subscriptions to `@foresightjs/react` so components only re-render when state fields they actually read change.
