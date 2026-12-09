---
sidebar_position: 2
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Svelte
  - SvelteKit
  - Attachment
  - "@attach"
  - "@foresightjs/svelte"
description: The foresight Svelte attachment from @foresightjs/svelte
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# foresight

`foresight` is the simplest way to add prefetching to a Svelte app. It is a Svelte [attachment](https://svelte.dev/docs/svelte/@attach): put it on an element with `{@attach}`, give it the options, and it registers and unregisters the element for you. Reach for [`useForesight`](./useForesight.md) instead when you need the element's prediction state.

## Usage

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
</script>

<button {@attach foresight({ callback: () => console.log("Prefetching...") })}>
  Hover to prefetch
</button>
```

The callback receives the element's [`ForesightElementState`](../configuration/registration-options.md#state-fields).

### With options

For more control, pass any [registration options](../configuration/registration-options.md):

```svelte
<button
  {@attach foresight({
    callback: handlePrefetch,
    hitSlop: { top: 20, bottom: 20, left: 20, right: 20 },
    name: "button-with-options",
    reactivateAfter: 3000,
  })}
>
  Hover to prefetch
</button>
```

## Reactive options

`foresight` accepts an options object or a getter that returns one. They differ in what happens when a reactive value changes:

- **Options object:** Svelte re-creates the attachment when a value read in the expression changes. The element is unregistered and registered again with a fresh prediction state.
- **Getter:** the registration stays and its options are updated in place, keeping the prediction state.

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"

  let enabled = $state(true)
</script>

<button {@attach foresight(() => ({ callback: handlePrefetch, enabled }))}>
  Hover to prefetch
</button>
```

Each options object describes the full configuration, so omitted fields reset to their defaults. Values only read inside the callback are always current when it runs and never cause an update.

## On components

Attachments pass through components that spread their props onto an element, so `foresight` also works on your own link and button components:

```svelte title="src/lib/Link.svelte"
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements"

  let { children, ...rest }: HTMLAnchorAttributes = $props()
</script>

<a {...rest}>{@render children?.()}</a>
```

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
  import Link from "$lib/Link.svelte"
</script>

<Link href="/about" {@attach foresight({ callback: () => prefetch("/about") })}>About</Link>
```
