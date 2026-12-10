---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Lit
  - Web Components
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in Lit using the foresight directive or ForesightController
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/lit js.foresight
```

Requires Lit 3. The package gives you the [`foresight`](./foresight.md) directive, [`ForesightController`](./ForesightController.md) and [`ForesightEventController`](./ForesightEventController.md). Everything works inside shadow DOM, and it is [SSR-safe](./ssr.md).

## Register an element

Put the `foresight` directive on an element and give it a callback:

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { foresight } from "@foresightjs/lit"

@customElement("prefetch-button")
class PrefetchButton extends LitElement {
  render() {
    return html`
      <button ${foresight({ callback: () => console.log("prefetch logic here") })}>Prefetch</button>
    `
  }
}
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The directive unregisters the element when it is removed.

## Registration options

Pass more options to tune an element:

```ts
html`
  <button
    ${foresight({
      callback: () => console.log("prefetch logic here"),
      hitSlop: 50, // grow the hit area by 50px on every side
      name: "my-button", // shown in the devtools
      meta: { route: "/about" }, // your own data, e.g. for analytics
      reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
    })}
  >
    Prefetch
  </button>
`
```

See [registration options](../configuration/registration-options.md) for the full list.

## Reading prediction state

To read the element's prediction state, use [`ForesightController`](./ForesightController.md). It exposes the element's `state`, re-renders the host when it changes, and gives you an `attach` directive to put on the element:

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("prefetch-button")
class PrefetchButton extends LitElement {
  #button = new ForesightController(this, {
    callback: () => console.log("prefetch logic here"),
  })

  render() {
    return html`
      <button ${this.#button.attach}>
        ${this.#button.state.status !== "idle" ? "Predicted!" : "Prefetch"}
      </button>
    `
  }
}
```

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once in the browser before your components render, typically in your app's entry module:

```ts title="src/main.ts"
import { ForesightManager } from "@foresightjs/lit"

ForesightManager.initialize({
  trajectoryPredictionTime: 80,
  touchDeviceStrategy: "viewport",
})
```

Keep `ForesightManager.initialize` and `ForesightManager.instance` out of code that also runs on the server. See [global settings](../configuration/global-settings.md) for every option.

## Devtools

The [devtools](../debugging/devtools.md) draw predictions on the page and show every registered element, which helps when tuning settings:

```bash
pnpm add -D js.foresight-devtools
```

```ts
import { ForesightDevtools } from "js.foresight-devtools"

ForesightDevtools.initialize()
```

## Next steps

Read [Prediction strategies](../getting-started/prediction-strategies.md) to see what triggers your callbacks and how to tune each strategy.
