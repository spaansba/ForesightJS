---
sidebar_position: 3
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Svelte
  - SvelteKit
  - Runes
  - useForesight
  - "@foresightjs/svelte"
description: The useForesight function from @foresightjs/svelte
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# useForesight

`useForesight` registers a single element and gives you back its reactive prediction `state`, plus an `attach` function to put on the element. Use it over the [`foresight`](./foresight.md) attachment when you want to read state like `status` in your markup.

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const about = useForesight({
    callback: () => console.log("user is likely to click this"),
    name: "about-link",
    hitSlop: 10,
  })
</script>

<a {@attach about.attach} href="/about" class:predicted={about.state.status !== "idle"}>About</a>
```

Call `useForesight` during component initialization and put `{@attach result.attach}` on the element. It registers the element when it mounts and unregisters it when the element is removed. If it is attached to a new element (for example inside a `{#key}` block), the latest element wins and the state follows it. Like [`foresight`](./foresight.md#on-components), `attach` also works on components that spread their props onto an element.

## Options

The options are the [registration options](./configuration/registration-options.md), minus the `element` (`attach` provides that). `callback` is the only required field.

A plain options object is read once. To make options reactive, pass a getter. The registration is updated in place when options change. Each options object describes the full configuration, so omitted fields reset to their defaults:

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  let enabled = $state(true)

  const about = useForesight(() => ({
    callback: () => prefetch("/about"),
    name: "about-link",
    enabled,
  }))
</script>
```

## Reactive state

`state` holds every [state](./configuration/registration-options.md#state-fields) field. It is an immutable snapshot that is replaced on every logical change, so reading it in your markup re-renders when it changes. The ones you'll reach for most:

- `status` → `"idle"` waiting for a hit, `"running"` while your (awaited) callback is mid-flight, `"succeeded"` or `"failed"` once it completed
- `isActive` → eligible to fire (not disabled, not on a limited connection, not parked)
- `lifecycle` → `"attached"`, `"parked"` (detached from the DOM, resumes when it reconnects) or `"unregistered"`
- `hitCount`, `status`, `error` → how the last run went

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const about = useForesight({
    callback: async () => {
      await fetch("/api/about")
    },
    name: "about",
  })
</script>

<a {@attach about.attach} href="/about" class:predicted={about.state.status !== "idle"}>
  About
  {#if about.state.status === "running"}…{/if}
</a>
```

Always read through the result (`about.state.status`). Destructuring `state` captures a single snapshot and loses reactivity. When the element is removed, `state` resets to the unregistered snapshot.

## Reactivating

Once the callback completes, the element stays `"succeeded"` or `"failed"` until `reactivateAfter` passes. Call `reactivate` to make it fire again sooner, for example when a reused element's target changes:

```svelte
<script lang="ts">
  let { href }: { href: string } = $props()

  const next = useForesight(() => ({
    callback: () => prefetch(href),
  }))

  $effect(() => {
    href
    next.reactivate()
  })
</script>

<a {@attach next.attach} {href}>Next</a>
```
