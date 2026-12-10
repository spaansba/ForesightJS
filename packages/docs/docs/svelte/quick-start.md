---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Svelte
  - SvelteKit
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in Svelte using the foresight attachment or useForesight
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/svelte js.foresight
```

Requires Svelte 5.29 or later (for [attachments](https://svelte.dev/docs/svelte/@attach)). The package gives you the [`foresight`](./foresight.md) attachment, [`useForesight`](./useForesight.md) and [`useForesightEvent`](./useForesightEvent.md). It is SSR-safe, so there's no need to disable SSR in SvelteKit.

## Register an element

Attach `foresight` to an element and give it a callback:

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
</script>

<button {@attach foresight({ callback: () => console.log("prefetch logic here") })}>
  Prefetch
</button>
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The attachment unregisters the element when it is removed.

## Registration options

Pass more options to tune an element:

```svelte
<button
  {@attach foresight({
    callback: () => console.log("prefetch logic here"),
    hitSlop: 50, // grow the hit area by 50px on every side
    name: "my-button", // shown in the devtools
    meta: { route: "/about" }, // your own data, e.g. for analytics
    reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
  })}
>
  Prefetch
</button>
```

See [registration options](../configuration/registration-options.md) for the full list.

## Reading prediction state

To read the element's prediction state, use [`useForesight`](./useForesight.md). It returns the reactive `state` plus an `attach` function to put on the element:

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const button = useForesight({
    callback: () => console.log("prefetch logic here"),
  })
</script>

<button {@attach button.attach}>
  {button.state.status !== "idle" ? "Predicted!" : "Prefetch"}
</button>
```

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once in the browser before your components mount: `main.ts` in a plain Svelte app, or `src/hooks.client.ts` in SvelteKit:

```ts title="src/hooks.client.ts"
import { ForesightManager } from "@foresightjs/svelte"

ForesightManager.initialize({
  trajectoryPredictionTime: 80,
  touchDeviceStrategy: "viewport",
})
```

Keep `ForesightManager.initialize` and `ForesightManager.instance` out of code that also runs on the server. See [global settings](../configuration/global-settings.md) for every option.

## Devtools

The [devtools](../debugging/devtools.md) draw predictions on the page and show every registered element, which helps when tuning settings:

```bash
pnpm add -D js.foresight-devtools
```

```ts
import { ForesightDevtools } from "js.foresight-devtools"

ForesightDevtools.initialize()
```

## Next steps

Read [Prediction strategies](../getting-started/prediction-strategies.md) to see what triggers your callbacks and how to tune each strategy.
