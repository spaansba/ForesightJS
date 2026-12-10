---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v3
  - v4
  - React
  - Vue
  - "@foresightjs/react"
  - "@foresightjs/vue"
  - Angular
  - "@foresightjs/angular"
description: Moving from the v3 copy-paste integrations to the official v4 React, Vue, and Angular packages
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"
import MigratingCore from "./_partials/_migrating-core.mdx"

# Migrating to v4

The goal of v4 is to make ForesightJS easier to set up. In v3 there were no official React, Vue, or Angular packages - the docs handed you a hook, composable, and directives to copy into your own project. v4 replaces that with official wrapper packages: [`@foresightjs/react`](./react/quick-start.md), [`@foresightjs/vue`](./vue/quick-start.md), and [`@foresightjs/angular`](./angular/quick-start.md). Install one, delete your copied files, and update a couple of names.

:::tip Upgrading to v5?
If you are upgrading from v3 to v5, read this page first and then follow [Migrating to v5](./migrating-to-v5.md).
:::

The breaking changes in core `js.foresight` exist to support these wrappers: frameworks like React, Vue, and Angular need immutable state snapshots and a subscription model to render reactively, so the core's element data was reworked into exactly that. These changes affect you even if you don't use the wrapper packages - see [Core](#core) below.

## Framework Packages

<Tabs groupId="framework">
<TabItem value="react" label="React" default>

Install [`@foresightjs/react`](./react/quick-start.md) and delete your hand-rolled `useForesight.ts`:

```bash
pnpm add @foresightjs/react js.foresight
```

Then update the import and the return shape:

```diff
- import useForesight from "./hooks/useForesight"
+ import { useForesight } from "@foresightjs/react"

- const { elementRef, registerResults } = useForesight({ callback, name })
+ const { elementRef, isRegistered, isPredicted } = useForesight({ callback, name })
```

- **The state is flattened onto the return value.** There's no `registerResults` object anymore. See [`useForesight`](./react/useForesight.md#reactive-state).
- **`elementRef` is now a callback ref.** You still attach it the same way (`ref={elementRef}`).
- **`registerResults.isTouchDevice` is gone.** Touch devices are handled internally by [`touchDeviceStrategy`](./configuration/global-settings.md#touch-device-settings).

</TabItem>
<TabItem value="vue" label="Vue">

Install [`@foresightjs/vue`](./vue/quick-start.md) and delete your hand-rolled `vForesight.ts` / `useForesight.ts`:

```bash
pnpm add @foresightjs/vue js.foresight
```

**[Directive](./vue/directive.md):**

```diff
- import { vForesight } from "@/directives/vForesight"
+ import { vForesight } from "@foresightjs/vue"

  app.directive("foresight", vForesight)
```

**[Composable](./vue/useForesight.md):**

```diff
- import { useForesight } from "./composables/useForesight"
+ import { useForesight } from "@foresightjs/vue"

- const { templateRef } = useForesight({ templateRefKey: "myButton", callback })
+ const { elementRef } = useForesight({ callback })
```

```diff
- <button ref="myButton">Hover</button>
+ <button :ref="elementRef">Hover</button>
```

You also get the [reactive state](./vue/useForesight.md#reactive-state) back as refs instead of a `registerResults` object.

</TabItem>
<TabItem value="angular" label="Angular">

Install [`@foresightjs/angular`](./angular/quick-start.md), delete your copied directive, and import the standalone [`ForesightDirective`](./angular/directive.md) from the package:

```bash
pnpm add @foresightjs/angular js.foresight
```

```diff
- import { ForesightDirective } from "./directives/foresight.directive"
+ import { ForesightDirective } from "@foresightjs/angular"
```

The directive selector is `[fsForesight]`:

```html
<a href="/pricing" [fsForesight]="prefetchPricing">Pricing</a>
```

For reactive state, export the directive as `foresight` and read its signal:

```html
<button [fsForesight]="prefetchCheckout" #foresight="foresight">
  {{ foresight.state().isPredicted ? "Ready" : "Checkout" }}
</button>
```

</TabItem>
</Tabs>

## Core

<MigratingCore />
