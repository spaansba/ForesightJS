---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v5

description: Upgrading from ForesightJS v4 to v5
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"
import MigratingV5Core from "./_partials/_migrating-v5-core.mdx"

# Migrating to v5

The goal of v5 is a **faster, smaller, and more predictable core** across every framework. Element state is no longer an implicit web of overlapping booleans: it is now one explicit state machine (`idle` → `running` → `succeeded` / `failed`). v5 also drops a runtime dependency for a faster built-in implementation, cutting the full bundle by **33%** (15.6 kB → 10.4 kB gzipped), alongside ~25% fewer false-positive mouse predictions, a redesigned DevTools panel, and the first official release of [`@foresightjs/svelte`](./svelte/installation.md).

Starting with v5, **all ForesightJS packages are lockstep-versioned**: `js.foresight@5`, `js.foresight-devtools@5`, and every `@foresightjs/*@5` framework package share the same major version. Upgrade your packages to `v5` together:

<Tabs groupId="framework">
<TabItem value="js" label="JavaScript" default>

```bash
npm install js.foresight@5 js.foresight-devtools@5
```

</TabItem>
<TabItem value="react" label="React">

```bash
npm install @foresightjs/react@5 js.foresight@5
```

The hook and component API is unchanged, but the reactive state follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`, and `registerCount` and `isLimitedConnection` are removed. The deprecated `UseForesightOptions` and `UseForesightResult` type aliases are removed: use `ForesightOptions` and `ForesightResult` instead.

```diff
- const { elementRef, isPredicted, isCallbackRunning } = useForesight({ callback })
+ const { elementRef, status } = useForesight({ callback })
+ const isPredicted = status !== "idle"
+ const isCallbackRunning = status === "running"
```

</TabItem>
<TabItem value="vue" label="Vue">

```bash
npm install @foresightjs/vue@5 js.foresight@5
```

The directive, composable and component API is unchanged, but the reactive state follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`, and `registerCount` and `isLimitedConnection` are removed. The deprecated `UseForesightOptions` and `UseForesightReturn` type aliases are removed: use `ForesightOptions` and `ForesightResult` instead.

```diff
- const { elementRef, isPredicted, isCallbackRunning } = useForesight({ callback })
+ const { elementRef, status } = useForesight({ callback })
+ const isPredicted = computed(() => status.value !== "idle")
```

</TabItem>
<TabItem value="svelte" label="Svelte">

```bash
npm install @foresightjs/svelte@5 js.foresight@5
```

`@foresightjs/svelte` launches directly at v5 to stay in lockstep with `js.foresight`. See the [Svelte Quick Start](./svelte/quick-start.md) to get started.

</TabItem>
<TabItem value="angular" label="Angular">

```bash
npm install @foresightjs/angular@5 js.foresight@5
```

The directive and component APIs are unchanged, but the state they expose follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`. On `ForesightService.register()`, the return type `ForesightRegistration` is renamed to `ForesightResult`, `update()` is renamed to `setOptions()`, and `getSnapshot()` is removed (read `result.state()` instead). `@angular/common` is now a peer dependency, which every Angular app already has.

</TabItem>
<TabItem value="astro" label="Astro">

```bash
npm install @foresightjs/astro@5 js.foresight@5 js.foresight-devtools@5
```

The integration options are unchanged. `registerForesight()` now returns `ForesightRegistration[]` instead of `ForesightRegisterResult[]`. Remove `positionHistorySize` and `enableManagerLogging` if you pass them as global settings, and update any CSS that targets `data-predicted` or `data-callback-running`, see below.

</TabItem>
</Tabs>

<MigratingV5Core />
