---
sidebar_position: 6
keywords:
  - ForesightJS
  - js.foresight
  - js.foresight-debugger
  - Events
  - Foresight Events
description: Documentation on how to use the built-in ForesightJS events
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"
import Events from "./_partials/_events.mdx"

# Events

ForesightManager emits events for element registration, prediction, and callback execution. The [ForesightJS DevTools](./debugging/devtools.md) use them for visual debugging, and you can listen to them yourself for telemetry, analytics, or counters.

## Usage

All events are visible in the logs tab of the [devtools](./debugging/devtools.md). In production you can listen to them with the framework helper or directly with `ForesightManager.instance.on()`, which returns an unsubscribe function:

<Tabs groupId="framework">
<TabItem value="js" label="JavaScript" default>

```typescript
import { ForesightManager } from "js.foresight"

const off = ForesightManager.instance.on("callbackCompleted", event => {
  console.log(
    `Callback executed for ${event.state.name} in ${event.hitType.kind} mode, which took ${event.durationMs} ms`
  )
})

// Later, remove the listener
off()
```

</TabItem>
<TabItem value="react" label="React">

Use [`useForesightEvent`](./react/useForesightEvent.md) to automatically add and clean up the listener:

```tsx
import { useState } from "react"
import { useForesightEvent } from "@foresightjs/react"

function PrefetchCounter() {
  const [hits, setHits] = useState(0)

  useForesightEvent("callbackInvoked", () => {
    setHits(count => count + 1)
  })

  return <p>{hits} prefetches triggered</p>
}
```

</TabItem>
<TabItem value="vue" label="Vue">

Use [`useForesightEvent`](./vue/useForesightEvent.md) to automatically add and clean up the listener:

```html
<script setup lang="ts">
  import { ref } from "vue"
  import { useForesightEvent } from "@foresightjs/vue"

  const hits = ref(0)

  useForesightEvent("callbackInvoked", () => {
    hits.value++
  })
</script>
```

</TabItem>
<TabItem value="svelte" label="Svelte">

Use [`useForesightEvent`](./svelte/useForesightEvent.md) to automatically add and clean up the listener:

```html
<script lang="ts">
  import { useForesightEvent } from "@foresightjs/svelte"

  let hits = $state(0)

  useForesightEvent("callbackInvoked", () => {
    hits++
  })
</script>
```

</TabItem>
<TabItem value="solid" label="Solid">

Use [`useForesightEvent`](./solid/useForesightEvent.md) to automatically add and clean up the listener:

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

</TabItem>
<TabItem value="lit" label="Lit">

Use [`ForesightEventController`](./lit/ForesightEventController.md) to automatically subscribe while connected:

```ts
import { LitElement, html } from "lit"
import { customElement, state } from "lit/decorators.js"
import { ForesightEventController } from "@foresightjs/lit"

@customElement("prefetch-counter")
class PrefetchCounter extends LitElement {
  @state() accessor hits = 0

  #hits = new ForesightEventController(this, "callbackInvoked", () => {
    this.hits++
  })

  render() {
    return html`<p>${this.hits} prefetches triggered</p>`
  }
}
```

</TabItem>
<TabItem value="angular" label="Angular">

Use [`injectForesightEvent`](./angular/injectForesightEvent.md) to automatically add and clean up the listener:

```ts
import { Component, signal } from "@angular/core"
import { injectForesightEvent } from "@foresightjs/angular"

@Component({
  selector: "app-prefetch-counter",
  template: `<p>{{ hits() }} prefetches triggered</p>`,
})
export class PrefetchCounterComponent {
  hits = signal(0)

  constructor() {
    injectForesightEvent("callbackInvoked", () => {
      this.hits.update(count => count + 1)
    })
  }
}
```

</TabItem>
</Tabs>

### AbortController support

`on()` also accepts an [AbortController signal](https://developer.mozilla.org/en-US/docs/Web/API/AbortController), handy for removing many listeners at once.

```typescript
const controller = new AbortController()

ForesightManager.instance.on("callbackCompleted", handleCallbackCompleted, {
  signal: controller.signal,
})

controller.abort()
```

<Events />
