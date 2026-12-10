---
sidebar_position: 3
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Lit
  - Web Components
  - Reactive controller
  - ForesightController
  - "@foresightjs/lit"
description: The ForesightController reactive controller from @foresightjs/lit
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# ForesightController

`ForesightController` is a Lit [reactive controller](https://lit.dev/docs/composition/controllers/) that registers a single element and gives you its prediction `state`, plus an `attach` directive to put on the element. Use it over the [`foresight`](./foresight.md) directive when you want to read state like `status` in your template.

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  #about = new ForesightController(this, {
    callback: () => console.log("user is likely to click this"),
    name: "about-link",
    hitSlop: 10,
  })

  render() {
    return html`
      <a
        href="/about"
        ${this.#about.attach}
        class=${this.#about.state.status !== "idle" ? "predicted" : ""}
      >
        About
      </a>
    `
  }
}
```

Create the controller as a class field and put `${controller.attach}` on the element. `attach` is built on Lit's [`ref`](https://lit.dev/docs/templates/directives/#ref) directive. It registers the element when it renders and unregisters it when the element leaves the template. If it is attached to a new element, the latest element wins and the state follows it. Use one controller per element.

## Options

The options are the [registration options](./configuration/registration-options.md), minus the `element` (`attach` provides that). `callback` is the only required field.

A plain options object is read once. To make options follow your component's properties, pass a getter. It is re-read on every host update and the registration is updated in place. Each options object describes the full configuration, so omitted fields reset to their defaults:

```ts
import { LitElement, html } from "lit"
import { customElement, property } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  @property({ type: Boolean }) accessor enabled = true

  #about = new ForesightController(this, () => ({
    callback: () => prefetch("/about"),
    name: "about-link",
    enabled: this.enabled,
  }))

  render() {
    return html`<a href="/about" ${this.#about.attach}>About</a>`
  }
}
```

## Reactivate

`reactivate()` re-arms a settled element so its callback can fire again, for example from a retry button:

```ts
html`
  ${
    this.#about.state.status === "failed"
      ? html`<button @click=${() => this.#about.reactivate()}>Retry</button>`
      : nothing
  }
`
```

## Reactive state

`state` holds every [state](./configuration/registration-options.md#state-fields) field. It is an immutable snapshot that is replaced on every logical change, and the host re-renders when it changes. The ones you'll reach for most:

- `status` → `"idle"` waiting for a hit, `"running"` while your (awaited) callback is mid-flight, `"succeeded"` or `"failed"` once it completed
- `isActive` → eligible to fire (not disabled, not on a limited connection, not parked)
- `lifecycle` → `"attached"`, `"parked"` (detached from the DOM, resumes when it reconnects) or `"unregistered"`
- `hitCount`, `status`, `error` → how the last run went

```ts
import { LitElement, html, nothing } from "lit"
import { customElement } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  #about = new ForesightController(this, {
    callback: async () => {
      await fetch("/api/about")
    },
    name: "about",
  })

  render() {
    return html`
      <a href="/about" ${this.#about.attach}>
        About ${this.#about.state.status === "running" ? "…" : nothing}
      </a>
    `
  }
}
```

Read `state` inside `render` so you always get the latest snapshot. While the host is disconnected the element is unregistered and the host stops re-rendering. Reconnecting registers it again.
