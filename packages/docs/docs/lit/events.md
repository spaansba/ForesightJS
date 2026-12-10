---
keywords:
  - ForesightJS
  - JS.Foresight
  - Lit
  - Web Components
  - Events
  - Foresight Events
  - ForesightEventController
description: Listen to the built-in ForesightJS events from Lit
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import Events from "../\_partials/\_events.mdx"

# Events

ForesightManager emits events for element registration, prediction, and callback execution. The [ForesightJS DevTools](./devtools.md) use them for visual debugging, and you can listen to them yourself for telemetry, analytics, or counters.

## Usage

In Lit the easiest way to listen to events is [`ForesightEventController`](./ForesightEventController.md), which adds and removes the listener for you:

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

The standard `ForesightManager.instance.on()` is also available if you want to listen outside of a component.

<Events />
