---
keywords:
  - ForesightJS
  - JS.Foresight
  - Svelte
  - SvelteKit
  - "@foresightjs/svelte"
  - element configuration
  - registration options
  - hitSlop
  - element metadata
description: The options you pass to the foresight attachment and useForesight
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

import ElementSettings from "../../\_partials/\_registration-options.mdx"

# Registration Options

In Svelte, the registration options are what you pass to the [`foresight`](../foresight.md) attachment or [`useForesight`](../useForesight.md). The attachment takes care of the element, so there is no `element` option. `callback` is the only required field.

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const about = useForesight({
    callback: () => {
      // Required: Function that executes when interaction is predicted
      console.log("prefetching")
    },
    hitSlop: 50, // slop around the element, making its hitbox bigger
    name: "about-link", // name visible in the debug tools
    meta: {
      route: "/about",
    }, // your custom meta data for analytics
    reactivateAfter: 5 * 60 * 1000, // time for the element to reactivate after the callback has been hit
    enabled: true, // when false the element stays registered but inactive
  })
</script>

<a {@attach about.elementRef} href="/about">About</a>
```

The attachment takes the same options:

```svelte
<button {@attach foresight({ callback: handlePrefetch, hitSlop: 50, name: "prefetch-button" })}>
  Hover to prefetch
</button>
```

Both APIs also accept a getter (`() => options`). With a getter, changed options update the existing registration in place, resetting omitted fields to their defaults. A plain options object on the attachment re-creates the registration when a reactive value in it changes, and on `useForesight` it is read once.

<ElementSettings />
