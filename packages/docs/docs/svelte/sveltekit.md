---
sidebar_position: 6
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Svelte
  - SvelteKit
  - preloadData
  - preloadCode
  - Routing
description: Preload SvelteKit routes with ForesightJS
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# SvelteKit

## SvelteKit's Preloading

SvelteKit's [link options](https://svelte.dev/docs/kit/link-options) preload a route when a link is hovered (`data-sveltekit-preload-data="hover"`, enabled on `<body>` in the default template) or tapped. ForesightJS starts earlier by predicting the target from mouse trajectory, Tab navigation, and scrolling, and only preloads links the user is likely to click.

## ForesightLink

Call SvelteKit's [`preloadData`](https://svelte.dev/docs/kit/$app-navigation#preloadData) in the callback. It loads both the route code and its `load` data without navigating. This component is meant for internal, client-routed links:

```svelte title="src/lib/ForesightLink.svelte"
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements"
  import { preloadData } from "$app/navigation"
  import { foresight } from "@foresightjs/svelte"

  let { href, children, ...rest }: HTMLAnchorAttributes & { href: string } = $props()
</script>

<a
  {href}
  data-sveltekit-preload-data="false"
  data-sveltekit-preload-code="false"
  {...rest}
  {@attach foresight({
    name: href,
    callback: async () => {
      await preloadData(href)
    },
  })}
>
  {@render children?.()}
</a>
```

Use it like a normal internal link:

```svelte title="src/routes/+page.svelte"
<script lang="ts">
  import ForesightLink from "$lib/ForesightLink.svelte"
</script>

<ForesightLink href="/about">About</ForesightLink>
```

Pass the same resolved URL you would use in a normal `href`, including your app's base path when applicable. Keep external URLs, downloads, and links that require a full page reload as normal anchors without ForesightJS.

## Fresh state per destination

`href` is read in the options expression, so Svelte re-creates the attachment when it changes. The old registration is unregistered and the new destination gets a fresh prediction state. By default a registration fires only once (`reactivateAfter: Infinity`), which matters for reused links in lists or persistent layouts. If you pass options as a getter instead, wrap the anchor in `{#key href}` to get the same fresh registration.

## Automatic preload settings

The two `"false"` attributes override inherited [automatic preload settings](https://svelte.dev/docs/kit/link-options) for this link, leaving ForesightJS in control of when to preload. Omit them to keep SvelteKit's automatic triggers as well. They do not disable explicit calls to `preloadData`, and the anchor still uses SvelteKit's normal click navigation.

## Code-only preloading

If you only want to import route code without running `load`, use [`preloadCode`](https://svelte.dev/docs/kit/$app-navigation#preloadCode) instead. Check the argument expected by your SvelteKit version: SvelteKit 2 accepts a pathname, while SvelteKit 3 accepts a route ID. Preloading data can run server requests before a click, so choose code-only preloading when speculative data loading is unsuitable.
