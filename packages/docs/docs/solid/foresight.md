---
sidebar_position: 2
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Solid
  - SolidJS
  - ref directive
  - "@foresightjs/solid"
description: The foresight ref directive from @foresightjs/solid
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# foresight

`foresight` is the simplest way to add prefetching to a Solid app. It is a ref directive: pass it to an element's `ref`, give it the options, and it registers and unregisters the element for you. Reach for [`useForesight`](./useForesight.md) instead when you need the element's prediction state.

## Usage

```tsx
import { foresight } from "@foresightjs/solid"

export const PrefetchButton = () => {
  return (
    <button ref={foresight({ callback: () => console.log("Prefetching...") })}>
      Hover to prefetch
    </button>
  )
}
```

The element is registered once it is attached and unregistered when its owner is disposed, for example when a `<Show>` or `<For>` branch is removed. The callback receives the element's [`ForesightElementState`](../configuration/registration-options.md#state-fields).

### With options

For more control, pass any [registration options](../configuration/registration-options.md):

```tsx
<button
  ref={foresight({
    callback: handlePrefetch,
    hitSlop: { top: 20, bottom: 20, left: 20, right: 20 },
    name: "button-with-options",
    reactivateAfter: 3000,
  })}
>
  Hover to prefetch
</button>
```

### With other refs

Solid accepts an array of refs, so `foresight` composes with your own:

```tsx
let el: HTMLAnchorElement | undefined

;<a href="/about" ref={[foresight({ callback: () => prefetch("/about") }), node => (el = node)]}>
  About
</a>
```

## Reactive options

`foresight` accepts an options object or an accessor that returns one:

- **Options object:** read once when the element registers.
- **Accessor:** the registration stays and its options are updated in place when a signal it reads changes, keeping the prediction state.

```tsx
import { createSignal } from "solid-js"
import { foresight } from "@foresightjs/solid"

export const PrefetchButton = () => {
  const [enabled, setEnabled] = createSignal(true)

  return (
    <button ref={foresight(() => ({ callback: handlePrefetch, enabled: enabled() }))}>
      Hover to prefetch
    </button>
  )
}
```

Each options object describes the full configuration, so omitted fields reset to their defaults. Values only read inside the callback are always current when it runs and never cause an update.

## On components

`ref` on a component is passed as a prop. Components that spread their props onto an element forward it, so `foresight` also works on your own link and button components:

```tsx title="src/components/Link.tsx"
import type { JSX } from "@solidjs/web"

export const Link = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  return <a {...props} />
}
```

```tsx
<Link href="/about" ref={foresight({ callback: () => prefetch("/about") })}>
  About
</Link>
```
