---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Solid
  - SolidJS
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in Solid using the foresight ref directive or useForesight
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/solid js.foresight
```

Requires Solid 2.0 or later. The package gives you the [`foresight`](./foresight.md) ref directive, [`useForesight`](./useForesight.md) and [`useForesightEvent`](./useForesightEvent.md). It is SSR-safe: importing it or calling it on the server never touches the DOM or starts the manager.

## Register an element

Pass `foresight` to an element's `ref` and give it a callback:

```tsx
import { foresight } from "@foresightjs/solid"

export const PrefetchButton = () => {
  return (
    <button ref={foresight({ callback: () => console.log("prefetch logic here") })}>
      Prefetch
    </button>
  )
}
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The element is unregistered when it is removed.

## Registration options

Pass more options to tune an element:

```tsx
<button
  ref={foresight({
    callback: () => console.log("prefetch logic here"),
    hitSlop: 50, // grow the hit area by 50px on every side
    name: "my-button", // shown in the devtools
    meta: { route: "/about" }, // your own data, e.g. for analytics
    reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
  })}
>
  Prefetch
</button>
```

See [registration options](../configuration/registration-options.md) for the full list.

## Reading prediction state

To read the element's prediction state, use [`useForesight`](./useForesight.md). It returns a `state` accessor plus a `ref` factory to put on the element:

```tsx
import { useForesight } from "@foresightjs/solid"

export const PrefetchButton = () => {
  const button = useForesight({
    callback: () => console.log("prefetch logic here"),
  })

  return (
    <button ref={button.ref()}>
      {button.state().status !== "idle" ? "Predicted!" : "Prefetch"}
    </button>
  )
}
```

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once in your browser entry before `render` or `hydrate`:

```tsx title="src/index.tsx"
import { render } from "@solidjs/web"
import { ForesightManager } from "@foresightjs/solid"
import { App } from "./App"

ForesightManager.initialize({
  trajectoryPredictionTime: 80,
  touchDeviceStrategy: "viewport",
})

render(() => <App />, document.getElementById("root")!)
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
