---
sidebar_position: 2
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Lit
  - Web Components
  - Directive
  - Element directive
  - "@foresightjs/lit"
description: The foresight Lit directive from @foresightjs/lit
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# foresight

`foresight` is the simplest way to add prefetching to a Lit app. It is an element [directive](https://lit.dev/docs/templates/directives/): put it on an element in your template, give it the options, and it registers and unregisters the element for you. Reach for [`ForesightController`](./ForesightController.md) instead when you need the element's prediction state.

## Usage

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { foresight } from "@foresightjs/lit"

@customElement("prefetch-button")
class PrefetchButton extends LitElement {
  render() {
    return html`
      <button ${foresight({ callback: () => console.log("Prefetching...") })}>
        Hover to prefetch
      </button>
    `
  }
}
```

The callback receives the element's [`ForesightElementState`](../configuration/registration-options.md#state-fields). The directive must be used in an element position, using it in a child or attribute position throws.

### With options

For more control, pass any [registration options](../configuration/registration-options.md):

```ts
html`
  <button
    ${foresight({
      callback: handlePrefetch,
      hitSlop: { top: 20, bottom: 20, left: 20, right: 20 },
      name: "button-with-options",
      reactivateAfter: 3000,
    })}
  >
    Hover to prefetch
  </button>
`
```

## Reactive options

The directive is re-evaluated on every render of the host, and the new options are applied to the existing registration in place. The prediction state is kept, so you can read reactive properties straight in the options:

```ts
import { LitElement, html } from "lit"
import { customElement, property } from "lit/decorators.js"
import { foresight } from "@foresightjs/lit"

@customElement("prefetch-button")
class PrefetchButton extends LitElement {
  @property({ type: Boolean }) accessor enabled = true

  render() {
    return html`
      <button ${foresight({ callback: handlePrefetch, enabled: this.enabled })}>
        Hover to prefetch
      </button>
    `
  }
}
```

Each options object describes the full configuration, so omitted fields reset to their defaults. Values only read inside the callback are always current when it runs.

## Lifecycle

- The element is registered on first render.
- It is unregistered when the element leaves the template (for example a `when` branch that turns off) or when the host is disconnected from the DOM.
- When the host is reconnected, the element is registered again.

## Shadow DOM

The directive registers the actual element in your component's shadow root, so it works the same in shadow DOM as in light DOM. No extra setup is needed.
