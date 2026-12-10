---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - React
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in React using the useForesight hook
last_updated:
  date: 2026-06-09
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/react js.foresight
```

The package gives you the [`useForesight`](./useForesight.md) hook, the [`Foresight`](./foresight-component.md) component and [`useForesightEvent`](./useForesightEvent.md).

## Register an element

Call `useForesight` with a callback and attach the returned `elementRef` to the element:

```tsx
import { useForesight } from "@foresightjs/react"

function PrefetchButton() {
  const { elementRef } = useForesight<HTMLButtonElement>({
    callback: () => console.log("prefetch logic here"),
  })

  return <button ref={elementRef}>Prefetch</button>
}
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The hook unregisters the element when the component unmounts.

## Registration options

Pass more options to tune an element:

```tsx
const { elementRef } = useForesight<HTMLButtonElement>({
  callback: () => console.log("prefetch logic here"),
  hitSlop: 50, // grow the hit area by 50px on every side
  name: "my-button", // shown in the devtools
  meta: { route: "/about" }, // your own data, e.g. for analytics
  reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
})
```

See [registration options](../configuration/registration-options.md) for the full list. The hook also returns the element's prediction state (`status`, `isActive`, …), see [useForesight](./useForesight.md#reactive-state).

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once at your app's entry point (`main.tsx`, or a top-level layout in Next.js), before your components render:

```tsx
import { ForesightManager } from "@foresightjs/react"

ForesightManager.initialize({
  trajectoryPredictionTime: 80,
  touchDeviceStrategy: "viewport",
})
```

See [global settings](../configuration/global-settings.md) for every option.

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
