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

Register your first element with ForesightJS in Svelte and see how prediction works.

## Basic Usage Example

The simplest way to register an element is the [`foresight`](./foresight.md) attachment. Attach it to an element and give it a callback (this is where your prefetching logic goes):

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
</script>

<button {@attach foresight({ callback: () => console.log("prefetch logic here") })}>
  Prefetch
</button>
```

That's it!

:::note Unregistration is automatic
The attachment registers the element when it mounts and unregisters it when it is removed, so you never have to call `unregister()` yourself. The same goes for `useForesight` below.
:::

## Provide registration options

To configure the element, add more [registration options](../configuration/registration-options.md):

```svelte
<button
  {@attach foresight({
    callback: () => console.log("prefetch logic here"),
    hitSlop: 50, // slop around the element, making its hitbox bigger
    name: "My Foresight button!", // name visible in the debug tools
    meta: {
      route: "/about",
    }, // your custom meta data for analytics
    reactivateAfter: 5 * 60 * 1000, // time for the element to reactivate after the callback has been hit
  })}
>
  Prefetch
</button>
```

## Reading prediction state

When you want to read the element's prediction state, use [`useForesight`](./useForesight.md). It returns the reactive `state` plus an `attach` function to put on the element:

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const button = useForesight({
    callback: () => console.log("prefetch logic here"),
    name: "my-button",
  })
</script>

<button {@attach button.attach}>
  {button.state.status !== "idle" ? "Predicted!" : "Prefetch"}
</button>
```

## Development Tools

ForesightJS has dedicated [Development Tools](../debugging/devtools.md) that help you understand and tune how prediction is working in your application:

```bash
pnpm add js.foresight-devtools
# or
npm install js.foresight-devtools
# or
yarn add js.foresight-devtools
```

```javascript
import { ForesightDevtools } from "js.foresight-devtools"

// Initialize development tools
ForesightDevtools.initialize({
  // optional props
})
```
