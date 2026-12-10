---
sidebar_position: 3
keywords:
  - ForesightJS
  - first element
  - basic usage
  - tutorial
  - getting started
description: Learn how to register your first element with ForesightJS and start predicting user intent
last_updated:
  date: 2026-06-09
  author: Bart Spaans
---

# Quick Start

:::tip Using a framework?
This page covers vanilla JavaScript (`js.foresight`). If you use [React](../react/quick-start.md), [Vue](../vue/quick-start.md), [Svelte](../svelte/quick-start.md), [Solid](../solid/quick-start.md), [Lit](../lit/quick-start.md), [Angular](../angular/quick-start.md), [Astro](../astro/quick-start.md), or [Preact](../react/preact.md), use the official package instead; it handles registration and cleanup for you.
:::

## Install

```bash
pnpm add js.foresight
```

## Register an element

```javascript
import { ForesightManager } from "js.foresight"

ForesightManager.instance.register({
  element: document.querySelector("#my-button"),
  callback: () => console.log("prefetch logic here"),
})
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs.

:::note Unregister removed elements
Call [`ForesightManager.instance.unregister(element)`](../debugging/static-properties.md#foresightmanagerinstanceunregisterelement-reason) when you remove an element for good. Detached elements stay registered (so they can resume if reattached) and can't be garbage collected until you do.
:::

## Registration options

Pass more options to tune an element:

```javascript
ForesightManager.instance.register({
  element: document.querySelector("#my-button"),
  callback: () => console.log("prefetch logic here"),
  hitSlop: 50, // grow the hit area by 50px on every side
  name: "my-button", // shown in the devtools
  meta: { route: "/about" }, // your own data, e.g. for analytics
  reactivateAfter: 5 * 60 * 1000, // fire again after 5 minutes
})
```

See [registration options](../configuration/registration-options.md) for the full list.

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once at your app's entry point, before registering anything:

```javascript
import { ForesightManager } from "js.foresight"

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

```javascript
import { ForesightDevtools } from "js.foresight-devtools"

ForesightDevtools.initialize()
```

## Next steps

Read [Prediction strategies](./prediction-strategies.md) to see what triggers your callbacks and how to tune each strategy.
