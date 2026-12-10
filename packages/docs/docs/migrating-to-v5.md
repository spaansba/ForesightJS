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
import sizes from "@site/src/bundle-size.json"
import MigratingV5Core from "./_partials/_migrating-v5-core.mdx"

# Migrating to v5

The goal of v5 is a **faster, smaller, and more predictable core** across every framework. Element state is no longer an implicit web of overlapping booleans: it is now one explicit state machine (`idle` → `running` → `succeeded` / `failed`). v5 also drops a runtime dependency for a faster built-in implementation, cutting the full bundle by **{`${Math.round((1 - sizes.gzip / 15.6) * 100)}%`}** (15.6 kB → {`${sizes.gzip} kB`} gzipped), alongside more accurate [mouse prediction](./getting-started/prediction-strategies.md#mouse-prediction), a redesigned [DevTools](./debugging/devtools.md) panel, and the first official releases of [`@foresightjs/svelte`](./svelte/quick-start.md), [`@foresightjs/solid`](./solid/quick-start.md), [`@foresightjs/lit`](./lit/quick-start.md), and [Preact](./react/preact.md) support.

Starting with v5, **all ForesightJS packages are lockstep-versioned**: `js.foresight@5`, `js.foresight-devtools@5`, and every `@foresightjs/*@5` framework package share the same major version. Upgrade your packages to `v5` together:

<Tabs groupId="framework">
<TabItem value="js" label="JavaScript" default>

```bash
pnpm add js.foresight@5
pnpm add -D js.foresight-devtools@5
```

</TabItem>
<TabItem value="react" label="React">

```bash
pnpm add @foresightjs/react@5 js.foresight@5
```

The [`useForesight`](./react/useForesight.md) hook and [`<Foresight>`](./react/foresight-component.md) component API is unchanged, but the reactive state follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`, and `registerCount` and `isLimitedConnection` are removed. The deprecated `UseForesightOptions` and `UseForesightResult` type aliases are removed: use [`ForesightOptions`](./getting-started/typescript.md) and `ForesightResult` instead.

```diff
- const { elementRef, isPredicted, isCallbackRunning } = useForesight({ callback })
+ const { elementRef, status } = useForesight({ callback })
+ const isPredicted = status !== "idle"
+ const isCallbackRunning = status === "running"
```

</TabItem>
<TabItem value="vue" label="Vue">

```bash
pnpm add @foresightjs/vue@5 js.foresight@5
```

The [`v-foresight`](./vue/directive.md) directive, [`useForesight`](./vue/useForesight.md) composable and [`<Foresight>`](./vue/foresight-component.md) component API is unchanged, but the reactive state follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`, and `registerCount` and `isLimitedConnection` are removed. The deprecated `UseForesightOptions` and `UseForesightReturn` type aliases are removed: use [`ForesightOptions`](./getting-started/typescript.md) and `ForesightResult` instead.

```diff
- const { elementRef, isPredicted, isCallbackRunning } = useForesight({ callback })
+ const { elementRef, status } = useForesight({ callback })
+ const isPredicted = computed(() => status.value !== "idle")
```

</TabItem>
<TabItem value="svelte" label="Svelte">

```bash
pnpm add @foresightjs/svelte@5 js.foresight@5
```

`@foresightjs/svelte` launches directly at v5 to stay in lockstep with `js.foresight`. See the [Svelte Quick Start](./svelte/quick-start.md) to get started.

</TabItem>
<TabItem value="solid" label="Solid">

```bash
pnpm add @foresightjs/solid@5 js.foresight@5
```

`@foresightjs/solid` launches directly at v5 to stay in lockstep with `js.foresight`. See the [Solid Quick Start](./solid/quick-start.md) to get started.

</TabItem>
<TabItem value="lit" label="Lit">

```bash
pnpm add @foresightjs/lit@5 js.foresight@5
```

`@foresightjs/lit` launches directly at v5 to stay in lockstep with `js.foresight`. See the [Lit Quick Start](./lit/quick-start.md) to get started.

</TabItem>
<TabItem value="angular" label="Angular">

```bash
pnpm add @foresightjs/angular@5 js.foresight@5
```

The [directive](./angular/directive.md) and [component](./angular/foresight-component.md) APIs are unchanged, but the state they expose follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`. On [`ForesightService.register()`](./angular/foresight-service.md), the return type `ForesightRegistration` is renamed to `ForesightResult`, `update()` is renamed to `setOptions()`, and `getSnapshot()` is removed (read `result.state()` instead). `@angular/common` is now a peer dependency, which every Angular app already has.

</TabItem>
<TabItem value="astro" label="Astro">

```bash
pnpm add @foresightjs/astro@5 js.foresight@5
pnpm add -D js.foresight-devtools@5
```

The [integration](./astro/integration.md) options are unchanged. [`registerForesight()`](./astro/register-foresight.md) now returns `ForesightRegistration[]` instead of `ForesightRegisterResult[]`. Remove `positionHistorySize` and `enableManagerLogging` if you pass them as [global settings](./configuration/global-settings.md), and update any CSS that targets `data-predicted` or `data-callback-running`, see below.

</TabItem>
</Tabs>

<MigratingV5Core />
