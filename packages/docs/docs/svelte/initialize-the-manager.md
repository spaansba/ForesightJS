---
keywords:
  - ForesightJS
  - initialize
  - ForesightManager
  - configuration
  - setup
  - Svelte
  - SvelteKit
description: Initialize the ForesightManager with custom global settings in a Svelte app (optional step)
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

import InitializeTheManager from "../\_partials/\_initialize-the-manager.mdx"

# Initialize the Manager

:::info Optional Step
This step is **not needed** if you don't want to configure ForesightJS. The manager will initialize automatically with default settings the first time an attachment registers an element.

If you don't want to configure anything, skip to [Quick Start](./quick-start.md).
:::

If you want to customize ForesightJS's global behavior, call `ForesightManager.initialize()` once in the browser before your components mount. In a plain Svelte app that is `main.ts`. In SvelteKit use `src/hooks.client.ts`, which only runs in the browser:

```ts title="src/hooks.client.ts"
import { ForesightManager } from "@foresightjs/svelte"

ForesightManager.initialize({
  touchDeviceStrategy: "onTouchStart",
})
```

Keep `ForesightManager.initialize` and `ForesightManager.instance` out of code that also runs on the server.

## Optional Settings

You can configure any of these [global settings](./configuration/global-settings.md).

<InitializeTheManager />

The manager also provides several static methods for inspecting which elements are registered, how many callbacks have run, and the registered [event](./events.md) listeners. You can find a list of these methods [here](./static-properties.md).
