---
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Angular
  - first element
  - tutorial
  - getting started
description: Register your first element with ForesightJS in Angular using the fsForesight directive
last_updated:
  date: 2026-06-26
  author: Bart Spaans
---

# Quick Start

## Install

```bash
pnpm add @foresightjs/angular js.foresight
```

The package gives you the standalone [`[fsForesight]`](./directive.md) directive, plus [`ForesightService`](./foresight-service.md), [`ForesightComponent`](./foresight-component.md) and [`injectForesightEvent`](./injectForesightEvent.md) for manual registration and events.

## Register an element

Import the directive, put it on an element and give it a callback:

```ts
import { Component } from "@angular/core"
import { ForesightDirective } from "@foresightjs/angular"

@Component({
  selector: "app-nav",
  standalone: true,
  imports: [ForesightDirective],
  template: `<button [fsForesight]="prefetchPricing">Pricing</button>`,
})
export class NavComponent {
  readonly prefetchPricing = () => {
    void fetch("/api/pricing")
  }
}
```

That's it. When ForesightJS predicts the user is heading for the button, your callback runs. The directive unregisters the element when it is destroyed.

## Registration options

Pass an options object instead of just a callback:

```html
<button
  [fsForesight]="{
    callback: prefetchCheckout,
    hitSlop: 50,
    name: 'checkout-button',
    meta: { route: '/checkout' },
    reactivateAfter: 5 * 60 * 1000,
    enabled: isCheckoutEnabled
  }"
>
  Checkout
</button>
```

See [registration options](../configuration/registration-options.md) for the full list.

## Reading prediction state

Export the directive as `foresight` to read its signal state in the template:

```html
<a href="/pricing" [fsForesight]="prefetchPricing" #foresight="foresight">
  {{ foresight.state().status === "succeeded" ? "Pricing ready" : "Pricing" }}
</a>
```

## Global settings (optional)

The manager starts with sensible defaults the first time you register an element. To change them, call `initialize` once in your `main.ts`, before your app renders:

```ts
import { ForesightManager } from "@foresightjs/angular"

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
