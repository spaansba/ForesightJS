---
sidebar_position: 4
keywords:
  - ForesightJS
  - JS.Foresight
  - Lit
  - Web Components
  - ForesightEventController
  - events
  - "@foresightjs/lit"
description: Listen to ForesightManager events from a Lit component
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# ForesightEventController

This is meant for high-level, app-wide use cases (analytics, debugging, a global prediction counter), not per-element logic. `ForesightEventController` subscribes a component to the [`ForesightManager` events](../events.md). Create it as a class field with the event name and a listener, and it adds and removes the listener for you.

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

You don't need to remove the listener yourself. It is subscribed while the host is connected and removed when the host disconnects, so it only runs in the browser.

The listener function is captured once. An arrow function class field reads `this` on every call, so it always sees the current properties:

```ts
import { LitElement } from "lit"
import { customElement, property } from "lit/decorators.js"
import { ForesightEventController, type CallbackCompletedEvent } from "@foresightjs/lit"

@customElement("prefetch-tracker")
class PrefetchTracker extends LitElement {
  @property({ attribute: false }) accessor onEvent:
    | ((event: CallbackCompletedEvent) => void)
    | undefined

  #completed = new ForesightEventController(this, "callbackCompleted", event =>
    this.onEvent?.(event)
  )
}
```

See [Events](../events.md) for the full list of event names and their payloads.
