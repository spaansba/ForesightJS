---
keywords:
  - ForesightJS
  - JS.Foresight
  - Solid
  - SolidJS
  - Events
  - Foresight Events
  - useForesightEvent
description: Listen to the built-in ForesightJS events from Solid
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import Events from "../\_partials/\_events.mdx"

# Events

ForesightManager emits events for element registration, prediction, and callback execution. The [ForesightJS DevTools](./devtools.md) use them for visual debugging, and you can listen to them yourself for telemetry, analytics, or counters.

## Usage

In Solid the easiest way to listen to events is [`useForesightEvent`](./useForesightEvent.md), which adds and removes the listener for you:

```tsx
import { createSignal } from "solid-js"
import { useForesightEvent } from "@foresightjs/solid"

export const PrefetchCounter = () => {
  const [hits, setHits] = createSignal(0)

  useForesightEvent("callbackInvoked", () => {
    setHits(h => h + 1)
  })

  return <p>{hits()} prefetches triggered</p>
}
```

The standard `ForesightManager.instance.on()` is also available if you want to listen outside of a component.

<Events />
