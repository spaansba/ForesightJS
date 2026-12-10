# @foresightjs/lit

[![npm version](https://img.shields.io/npm/v/@foresightjs/lit?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/lit)
[![npm downloads](https://img.shields.io/npm/dt/@foresightjs/lit?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/lit)
[![core downloads](https://img.shields.io/npm/dt/js.foresight?label=core%20downloads&style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)

Official Lit bindings for [ForesightJS](https://foresightjs.com/), a lightweight library that predicts user intent (mouse trajectory, keyboard navigation, scroll, touch) to trigger callbacks like prefetching _before_ the user interacts.

- **Docs:** [foresightjs.com/docs/lit/quick-start](https://foresightjs.com/docs/lit/quick-start)
- **Core library:** [`js.foresight`](https://www.npmjs.com/package/js.foresight)
- **Playground:** [foresightjs.com](https://foresightjs.com/#playground)

## Installation

```bash
pnpm add @foresightjs/lit js.foresight
# or
npm install @foresightjs/lit js.foresight
```

Requires Lit 3.

## What's included

- `foresight` -> element directive to register an element with an options object
- `ForesightController` -> reactive controller that registers one element, re-renders the host with its state, and exposes `reactivate()`
- `ForesightEventController` -> reactive controller that subscribes to a ForesightManager event while the host is connected

Everything works inside shadow DOM. For usage and examples, see the [Lit documentation](https://foresightjs.com/docs/lit/quick-start).

## Quick start

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { foresight } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  render() {
    return html` <a href="/about" ${foresight({ callback: () => fetch("/about") })}>About</a> `
  }
}
```

ForesightJS runs the callback when it predicts interaction with the link. Replace `fetch` with your router or data cache's prefetch function. Your app owns caching and navigation.

Need the element's state? Use `ForesightController`:

```ts
import { LitElement, html } from "lit"
import { customElement, property } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  @property({ type: Boolean }) accessor enabled = true

  #about = new ForesightController(this, () => ({
    callback: () => fetch("/about"),
    enabled: this.enabled,
  }))

  render() {
    return html`
      <a href="/about" ${this.#about.attach}>
        ${this.#about.state.status !== "idle" ? "Predicted" : "About"}
      </a>
    `
  }
}
```

Pass a getter when options depend on component properties. It is re-read on every host update and the registration is updated in place.

### SSR and client initialization

Importing the package and constructing controllers is SSR-safe. Registration only happens in the browser.

The manager initializes automatically with defaults. For custom global settings, call `ForesightManager.initialize()` once in a browser entry point before your components render:

```ts
import { ForesightManager } from "@foresightjs/lit"

ForesightManager.initialize({ defaultHitSlop: 20 })
```

## Contributing

Please see the [contributing guidelines](https://github.com/spaansba/ForesightJS/blob/main/CONTRIBUTING.md).

## License

[MIT](./LICENSE)
