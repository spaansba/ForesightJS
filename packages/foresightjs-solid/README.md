# @foresightjs/solid

[![npm version](https://img.shields.io/npm/v/@foresightjs/solid?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/solid)
[![npm downloads](https://img.shields.io/npm/dt/@foresightjs/solid?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/solid)
[![core downloads](https://img.shields.io/npm/dt/js.foresight?label=core%20downloads&style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)

Official Solid 2.0 bindings for [ForesightJS](https://foresightjs.com/), a lightweight library that predicts user intent (mouse trajectory, keyboard navigation, scroll, touch) to trigger callbacks like prefetching _before_ the user interacts.

- **Docs:** [foresightjs.com/docs/solid/quick-start](https://foresightjs.com/docs/solid/quick-start)
- **Core library:** [`js.foresight`](https://www.npmjs.com/package/js.foresight)
- **Playground:** [foresightjs.com](https://foresightjs.com/#playground)

## Installation

```bash
pnpm add @foresightjs/solid js.foresight
# or
npm install @foresightjs/solid js.foresight
```

Requires Solid 2.0 or later.

## What's included

- `foresight` -> ref directive to register an element with an options object or accessor
- `useForesight` -> register a single element and read its reactive state
- `useForesightEvent` -> subscribe to a ForesightManager event for the lifetime of the owner

For usage and examples, see the [Solid documentation](https://foresightjs.com/docs/solid/quick-start).

## Quick start

```tsx
import { foresight } from "@foresightjs/solid"

const Nav = () => (
  <a
    href="/about"
    ref={foresight({
      callback: async () => {
        await fetch("/about")
      },
    })}
  >
    About
  </a>
)
```

ForesightJS runs the callback when it predicts interaction with the link. Replace `fetch` with your router or data cache's prefetch function. Your app owns caching and navigation.

Need the element's state? Use `useForesight`:

```tsx
import { useForesight } from "@foresightjs/solid"

const Nav = () => {
  const about = useForesight({ callback: () => fetch("/about") })

  return (
    <a href="/about" ref={about.ref()}>
      {about.state().status !== "idle" ? "Predicted" : "About"}
    </a>
  )
}
```

`about.ref()` is a directive factory, so call it in the JSX. The element unregisters when its owner (a `<Show>` or `<For>` branch, or the component) is disposed.

Pass an accessor (`foresight(() => options)`, `useForesight(() => options)`) when options depend on reactive state, so changes update the registration in place. Compose with other ref directives using an array: `ref={[foresight(options), tooltip(content)]}`.

### SSR and client initialization

Importing the package and calling `foresight` or `useForesight` is SSR-safe. Elements register in `onSettled`, which only runs in the browser.

The manager initializes automatically with defaults. For custom global settings, call `ForesightManager.initialize()` once in a browser entry point before `render` or `hydrate`:

```ts
import { ForesightManager } from "@foresightjs/solid"

ForesightManager.initialize({ defaultHitSlop: 20 })
```

## Contributing

Please see the [contributing guidelines](https://github.com/spaansba/ForesightJS/blob/main/CONTRIBUTING.md).

## License

[MIT](./LICENSE)
