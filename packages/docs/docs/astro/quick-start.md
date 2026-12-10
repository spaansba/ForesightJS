---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Astro
  - tutorial
  - getting started
description: Prefetch your first links with ForesightJS in Astro
last_updated:
  date: 2026-07-09
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/astro js.foresight
```

Add the integration to your Astro config. With `prefetchAll: true` and `defaultStrategy: "foresight"`, every internal link is prefetched when intent is predicted, without touching your markup:

```js title="astro.config.mjs"
import { defineConfig } from "astro/config"
import foresight from "@foresightjs/astro"

export default defineConfig({
  integrations: [
    foresight({
      prefetchAll: true,
      defaultStrategy: "foresight",
    }),
  ],
})
```

That's it. Unlike the other framework packages you don't register elements yourself. The integration registers your links and prefetches them through Astro's own prefetch pipeline.

## Per link

Links can still use Astro's native strategies or opt out:

```html
<a href="/about">About</a>
<!-- prefetched when intent is predicted -->
<a href="/docs" data-astro-prefetch="viewport">Docs</a>
<!-- Astro's own strategy -->
<a href="/big" data-astro-prefetch="false">Big page</a>
<!-- no prefetch at all -->
```

Without `defaultStrategy: "foresight"`, only links that opt in are handled by ForesightJS:

```html
<a href="/pricing" data-astro-prefetch="foresight">Pricing</a>
```

Astro's native strategies (`tap`, `hover`, `viewport`, `load`) keep working. See the [`foresight()` options](./integration.md) for how the two configs combine.

## Registration options

Set options per link with [data attributes](./data-attributes.md) or the typed [`<ForesightLink>`](./foresight-link.md) component:

```html
<a href="/pricing" data-astro-prefetch="foresight" data-foresight-hit-slop="30">Pricing</a>
```

For custom callbacks instead of page prefetching, use [`registerForesight`](./register-foresight.md).

## Global settings (optional)

The integration starts the manager with sensible defaults on every page. To change them, pass a `manager` object to the integration:

```js title="astro.config.mjs"
foresight({
  manager: {
    trajectoryPredictionTime: 80,
    touchDeviceStrategy: "viewport",
  },
})
```

See [global settings](../configuration/global-settings.md) for every option.

## Devtools

The [devtools](../debugging/devtools.md) draw predictions on the page and show every registered element, which helps when tuning settings. Install them and enable the integration's `devtools` option to load them during `astro dev`:

```bash
pnpm add -D js.foresight-devtools
```

```js
foresight({
  devtools: true,
})
```

## Next steps

Read [Prediction strategies](../getting-started/prediction-strategies.md) to see what triggers your callbacks and how to tune each strategy.
