---
sidebar_position: 6
keywords:
  - ForesightJS
  - JS.Foresight
  - Lit
  - Web Components
  - SSR
  - "@lit-labs/ssr"
  - Server-side rendering
description: Use ForesightJS with Lit server-side rendering
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# SSR

`@foresightjs/lit` is safe to import and use in components that render on the server with [Lit SSR](https://lit.dev/docs/ssr/overview/).

- Importing the package and constructing a `ForesightController` or `ForesightEventController` does not touch browser globals or the manager.
- The `foresight` directive and controllers only talk to the `ForesightManager` in the browser. Lit SSR does not run element-part directive updates or `hostUpdate`, so nothing registers on the server. `ForesightEventController` also skips subscribing when there is no `document`, so it stays inert with `LitElementRenderer.renderOptions` `connectedCallback: true`.
- After hydration, elements register as usual.

Initialize the manager in a browser-only entry module, not in code that also runs on the server:

```ts title="src/client.ts"
import { ForesightManager } from "@foresightjs/lit"

ForesightManager.initialize({
  touchDeviceStrategy: "viewport",
})
```

Keep `ForesightManager.initialize` and `ForesightManager.instance` out of shared component code. The manager is created with default settings on first registration if you skip `initialize`.
