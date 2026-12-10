---
sidebar_position: 4
keywords:
  - ForesightJS
  - JS.Foresight
  - Solid
  - SolidJS
  - useForesightEvent
  - events
  - "@foresightjs/solid"
description: Listen to ForesightManager events from a Solid component
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# useForesightEvent

This is meant for high-level, app-wide use cases (analytics, debugging, a global prediction counter), not per-element logic. `useForesightEvent` subscribes a component to the [`ForesightManager` events](../events.md). Call it in your component body with the event name and a listener, and it adds and removes the listener for you.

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

You don't need to remove the listener yourself, it is removed when the owner is disposed. It subscribes right away, so it also sees elements registered during the component's own first render. The subscription only runs in the browser.

The listener function is captured once. It can read current signals, but a callback prop passed directly keeps its initial value. Wrap it to always call the latest prop:

```tsx
import { useForesightEvent, type CallbackCompletedEvent } from "@foresightjs/solid"

export const Telemetry = (props: { onEvent: (event: CallbackCompletedEvent) => void }) => {
  useForesightEvent("callbackCompleted", event => props.onEvent(event))

  return null
}
```

See [Events](../events.md) for the full list of event names and their payloads.
