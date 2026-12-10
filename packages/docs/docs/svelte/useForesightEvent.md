---
sidebar_position: 4
keywords:
  - ForesightJS
  - JS.Foresight
  - Svelte
  - SvelteKit
  - useForesightEvent
  - events
  - "@foresightjs/svelte"
description: Listen to ForesightManager events from a Svelte component
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# useForesightEvent

This is meant for high-level, app-wide use cases (analytics, debugging, a global prediction counter), not per-element logic. `useForesightEvent` subscribes a component to the [`ForesightManager` events](../events.md). Call it during component initialization with the event name and a listener, and it adds and removes the listener for you.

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

You don't need to remove the listener yourself, it is removed when the component is destroyed. The subscription only runs in the browser.

The listener function is captured once. It can read current component state, but a callback prop passed directly keeps its initial value. Wrap it to always call the latest prop:

```svelte
<script lang="ts">
  import { useForesightEvent, type CallbackCompletedEvent } from "@foresightjs/svelte"

  let { onEvent }: { onEvent: (event: CallbackCompletedEvent) => void } = $props()

  useForesightEvent("callbackCompleted", event => onEvent(event))
</script>
```

See [Events](../events.md) for the full list of event names and their payloads.
