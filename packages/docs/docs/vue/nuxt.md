---
sidebar_position: 7
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Nuxt
  - NuxtLink
  - preloadRouteComponents
  - Vue
  - Routing
description: Integration details to add ForesightJS to your Nuxt projects
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# Nuxt

## Nuxt's Default Prefetching

By default, [`<NuxtLink>`](https://nuxt.com/docs/api/components/nuxt-link) prefetches every internal link as it enters the viewport (`prefetch-on="visibility"`), or on hover/focus when configured with `prefetch-on="interaction"`.

ForesightJS starts earlier than hover prefetching by predicting the target from mouse trajectory, Tab navigation, and scrolling, while avoiding the wasted requests of viewport prefetching.

## ForesightLink Component

Create a `ForesightLink.vue` component in your `components/` directory (`app/components/` in Nuxt 4, `components/` in Nuxt 3) so Nuxt auto-imports it everywhere. It wraps `<NuxtLink>` with `:prefetch="false"` and calls Nuxt's auto-imported [`preloadRouteComponents`](https://nuxt.com/docs/api/utils/preload-route-components) inside [`useForesight`](./useForesight.md).

`elementRef` works directly on `<NuxtLink>` (it unwraps the component instance to the underlying `<a>` element), so no extra wrapper element is needed. On mobile devices ForesightJS falls back to the configured [`touchDeviceStrategy`](../configuration/global-settings.md#touch-device-settings).

```html title="app/components/ForesightLink.vue"
<script setup lang="ts">
  import { useForesight, type ForesightOptions } from "@foresightjs/vue"
  import type { NuxtLinkProps } from "#app"

  interface Props extends Omit<NuxtLinkProps, "prefetch" | "noPrefetch"> {
    to: string
    hitSlop?: ForesightOptions["hitSlop"]
    name?: ForesightOptions["name"]
    meta?: ForesightOptions["meta"]
    reactivateAfter?: ForesightOptions["reactivateAfter"]
    enabled?: ForesightOptions["enabled"]
  }

  const props = defineProps<Props>()

  const { elementRef } = useForesight(() => ({
    callback: async () => {
      await preloadRouteComponents(props.to)
    },
    hitSlop: props.hitSlop,
    name: props.name ?? props.to,
    meta: props.meta,
    reactivateAfter: props.reactivateAfter,
    enabled: props.enabled,
  }))
</script>

<template>
  <NuxtLink :ref="elementRef" :to="to" :prefetch="false" v-bind="$attrs">
    <slot />
  </NuxtLink>
</template>
```

## Usage

Because Nuxt auto-imports components from `components/`, you can use `<ForesightLink>` directly in any page or layout:

```html title="app/pages/index.vue"
<template>
  <nav>
    <ForesightLink to="/pricing" :hit-slop="20">Pricing</ForesightLink>
    <ForesightLink to="/about">About</ForesightLink>
  </nav>
</template>
```

## Global Settings (Optional)

If you want to customize [global settings](../configuration/global-settings.md) or enable [DevTools](../debugging/devtools.md) in Nuxt, initialize them in a client-only plugin so they never run during SSR:

```ts title="app/plugins/foresight.client.ts"
import { ForesightManager } from "@foresightjs/vue"

export default defineNuxtPlugin(() => {
  ForesightManager.initialize({
    trajectoryPredictionTime: 100,
    touchDeviceStrategy: "onTouchStart",
  })
})
```

:::note Route chunks vs. API data
`preloadRouteComponents` preloads the target page's JS/CSS chunks and layouts. If your destination page also fetches API data, you can warm that data in the same callback (for example with `$fetch` or your query client) alongside `preloadRouteComponents`.
:::
