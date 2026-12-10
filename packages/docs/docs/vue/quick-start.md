---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Vue
  - Vue.js
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in Vue using the v-foresight directive or the useForesight composable
last_updated:
  date: 2026-06-09
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/vue js.foresight
```

The package gives you the [`v-foresight`](./directive.md) directive, the [`useForesight`](./useForesight.md) and [`useForesightEvent`](./useForesightEvent.md) composables and the [`Foresight`](./foresight-component.md) component.

## Register an element

Put the `v-foresight` directive on an element and give it a callback:

```html
<script setup lang="ts">
  import { vForesight } from "@foresightjs/vue"
</script>

<template>
  <button v-foresight="() => console.log('prefetch logic here')">Prefetch</button>
</template>
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The directive unregisters the element when it unmounts.

## Registration options

Pass an options object instead of a bare callback:

```html
<template>
  <button
    v-foresight="{
      callback: () => console.log('prefetch logic here'),
      hitSlop: 50, // grow the hit area by 50px on every side
      name: 'my-button', // shown in the devtools
      meta: { route: '/about' }, // your own data, e.g. for analytics
      reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
    }"
  >
    Prefetch
  </button>
</template>
```

See [registration options](../configuration/registration-options.md) for the full list.

## Reading prediction state

To read the element's prediction state, use the [`useForesight`](./useForesight.md) composable or the [`Foresight`](./foresight-component.md) component. The composable returns the state as refs plus an `elementRef` to bind to the element:

```html
<script setup lang="ts">
  import { useForesight } from "@foresightjs/vue"

  const { elementRef, status } = useForesight({
    callback: () => console.log("prefetch logic here"),
  })
</script>

<template>
  <button :ref="elementRef">{{ status !== "idle" ? "Predicted!" : "Prefetch" }}</button>
</template>
```

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once in your `main.ts`, before mounting the app:

```ts
import { ForesightManager } from "@foresightjs/vue"

ForesightManager.initialize({
  trajectoryPredictionTime: 80,
  touchDeviceStrategy: "viewport",
})
```

See [global settings](../configuration/global-settings.md) for every option.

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
