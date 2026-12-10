---
keywords:
  - ForesightJS
  - JS.Foresight
  - Solid
  - SolidJS
  - "@foresightjs/solid"
  - element configuration
  - registration options
  - hitSlop
  - element metadata
description: The options you pass to the foresight ref directive and useForesight
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import ElementSettings from "../../\_partials/\_registration-options.mdx"

# Registration Options

In Solid, the registration options are what you pass to the [`foresight`](../foresight.md) ref directive or [`useForesight`](../useForesight.md). The ref takes care of the element, so there is no `element` option. `callback` is the only required field.

```tsx
import { useForesight } from "@foresightjs/solid"

export const AboutLink = () => {
  const about = useForesight({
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

  return (
    <a href="/about" ref={about.ref()}>
      About
    </a>
  )
}
```

The ref directive takes the same options:

```tsx
<button ref={foresight({ callback: handlePrefetch, hitSlop: 50, name: "prefetch-button" })}>
  Hover to prefetch
</button>
```

Both APIs also accept an accessor (`() => options`). With an accessor, changed options update the existing registration in place, resetting omitted fields to their defaults. A plain options object is read once.

<ElementSettings />
