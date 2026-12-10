---
keywords:
  - ForesightJS
  - JS.Foresight
  - Lit
  - Web Components
  - "@foresightjs/lit"
  - element configuration
  - registration options
  - hitSlop
  - element metadata
description: The options you pass to the foresight directive and ForesightController
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import ElementSettings from "../../\_partials/\_registration-options.mdx"

# Registration Options

In Lit, the registration options are what you pass to the [`foresight`](../foresight.md) directive or [`ForesightController`](../ForesightController.md). The directive and `attach` take care of the element, so there is no `element` option. `callback` is the only required field.

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { ForesightController } from "@foresightjs/lit"

@customElement("about-link")
class AboutLink extends LitElement {
  #about = new ForesightController(this, {
    callback: () => {
      // Required: Function that executes when interaction is predicted
      console.log("prefetching")
    },
    hitSlop: 50, // slop around the element, making its hitbox bigger
    name: "about-link", // name visible in the debug tools
    meta: {
      route: "/about",
    }, // your custom meta data for analytics
    reactivateAfter: 5 * 60 * 1000, // time for the element to reactivate after the callback has been hit
    enabled: true, // when false the element stays registered but inactive
  })

  render() {
    return html`<a href="/about" ${this.#about.attach}>About</a>`
  }
}
```

The directive takes the same options:

```ts
html`
  <button ${foresight({ callback: handlePrefetch, hitSlop: 50, name: "prefetch-button" })}>
    Hover to prefetch
  </button>
`
```

The directive re-applies its options in place on every render. `ForesightController` reads a plain options object once, and also accepts a getter (`() => options`) that is re-read on every host update. Either way the existing registration is updated in place, resetting omitted fields to their defaults.

<ElementSettings />
