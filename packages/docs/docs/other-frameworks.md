---
keywords:
  - ForesightJS
  - Angular
  - Svelte
  - Qwik
  - Lit
  - integration
  - subscribe
  - getSnapshot
description: Use ForesightJS in frameworks without an official package and build reactive bindings with the subscribe pattern
last_updated:
  date: 2026-06-09
  author: Bart Spaans
---

# Other Frameworks

There are official packages for [React](./react/quick-start.md) (including [Preact](./react/preact.md) via `preact/compat`), [Vue](./vue/quick-start.md), [Svelte](./svelte/quick-start.md), [Solid](./solid/quick-start.md), [Lit](./lit/quick-start.md), [Angular](./angular/quick-start.md), and [Astro](./astro/quick-start.md). For every other framework (Qwik, Alpine, etc.) `js.foresight` has everything you need to build your own thin binding. This page shows the two pieces involved: registering from a component lifecycle, and the subscribe pattern for reactive state.

## Registering from a component

Register the element when your component mounts and unregister when it is destroyed. Detaching an element from the DOM does **not** unregister it (it is parked and resumes if it reattaches), so the cleanup call matters. Most bindings come down to this shape:

```js
import { ForesightManager } from "js.foresight"

// Call when the element mounts, and call the returned function when it is destroyed
export function registerForesight(element, options) {
  const { unregister } = ForesightManager.instance.register({
    element,
    ...options,
  })

  return unregister
}
```

The options are the same [registration options](./configuration/registration-options.md) as everywhere else; `callback` is the only required field.

## The subscribe pattern

:::tip Most of the time you don't need this
If you only want to fire a callback (prefetching, preloading, etc.), the registration snippet above is all you need and you can skip this entire section. The subscribe pattern only matters when you want to drive reactive state from a registration, which is mainly something full framework adapters do (like our official [React](./react/quick-start.md), [Vue](./vue/quick-start.md), [Angular](./angular/quick-start.md), [Svelte](./svelte/quick-start.md), [Solid](./solid/quick-start.md), and [Lit](./lit/quick-start.md) packages).
:::

`register()` returns a [`ForesightRegistration`](./configuration/registration-options.md#registration-return-value) with `unregister`, `setOptions`, `reactivate`, `subscribe`, and `getSnapshot`. The state returned by `getSnapshot()` is an immutable snapshot whose reference is replaced (never mutated) on every logical change, which makes it plug into any reactivity system:

```js
const reg = ForesightManager.instance.register({
  element,
  callback: () => prefetch("/about"),
})

const unsubscribe = reg.subscribe(() => {
  const state = reg.getSnapshot()
  element.classList.toggle("predicted", state.status !== "idle")
})

// when the component is destroyed
unsubscribe()
reg.unregister()
```

`subscribe(listener)` calls your listener on every logical state change and returns an unsubscribe function. `getSnapshot()` returns the current snapshot; because the reference only changes when the state changes, equality checks are enough to know whether to re-render.

This is exactly how the official packages are built:

- **React** feeds the pair straight into `useSyncExternalStore(reg.subscribe, reg.getSnapshot)`.
- **Vue** copies snapshot fields into a reactive object inside `subscribe` and exposes them as readonly refs.
- **Angular** stores the snapshot in a signal and updates it inside `subscribe`.
- **Svelte (runes)** wraps `subscribe` with `createSubscriber` so reads of `getSnapshot()` track reactively without copying state.
- **Solid** keeps the snapshot in a signal and sets it inside `subscribe`.
- **Lit** reads `getSnapshot()` in `render` and calls `host.requestUpdate()` inside `subscribe` from a reactive controller.

If you build a binding for your framework, sharing it is highly appreciated!
