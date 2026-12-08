---
keywords:
  - ForesightJS
  - JS.Foresight
  - Svelte
  - SvelteKit
  - Events
  - Foresight Events
  - useForesightEvent
description: Listen to the built-in ForesightJS events from Svelte
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

import Events from "../\_partials/\_events.mdx"

# Events

ForesightManager emits events for element registration, prediction, and callback execution. The [ForesightJS DevTools](./devtools.md) use them for visual debugging, and you can listen to them yourself for telemetry, analytics, or counters.

## Usage

In Svelte the easiest way to listen to events is [`useForesightEvent`](./useForesightEvent.md), which adds and removes the listener for you:

```svelte
<script lang="ts">
  import { useForesightEvent } from "@foresightjs/svelte"

  let hits = $state(0)

  useForesightEvent("callbackInvoked", () => {
    hits++
  })
</script>

<p>{hits} prefetches triggered</p>
```

The standard `ForesightManager.instance.addEventListener` / `removeEventListener` pattern is also available if you want to listen outside of a component.

<Events />
