# @foresightjs/svelte

[![npm version](https://img.shields.io/npm/v/@foresightjs/svelte?style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/svelte)
[![npm downloads](https://img.shields.io/npm/dt/@foresightjs/svelte?style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/svelte)
[![core downloads](https://img.shields.io/npm/dt/js.foresight?label=core%20downloads&style=flat&logo=npm&logoColor=white&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)

Official Svelte 5 bindings for [ForesightJS](https://foresightjs.com/), a lightweight library that predicts user intent (mouse trajectory, keyboard navigation, scroll, touch) to trigger callbacks like prefetching _before_ the user interacts.

- **Docs:** [foresightjs.com/docs/svelte/installation](https://foresightjs.com/docs/svelte/installation)
- **Core library:** [`js.foresight`](https://www.npmjs.com/package/js.foresight)
- **Playground:** [foresightjs.com](https://foresightjs.com/#playground)

## Installation

```bash
pnpm add @foresightjs/svelte js.foresight
# or
npm install @foresightjs/svelte js.foresight
```

Requires Svelte 5.29 or later (attachments).

## What's included

- `foresight` -> attachment to register an element with an options object or getter
- `useForesight` -> register a single element and read its reactive state
- `useForesightEvent` -> subscribe to a ForesightManager event for the lifetime of the component

For usage and examples, see the [Svelte documentation](https://foresightjs.com/docs/svelte/installation).

## Quick start

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
</script>

<a
  href="/about"
  {@attach foresight({
    callback: async () => {
      await fetch("/about")
    },
  })}
>
  About
</a>
```

ForesightJS runs the callback when it predicts interaction with the link. Replace `fetch` with your router or data cache's prefetch function, for example SvelteKit's `preloadData`. Your app owns caching and navigation.

Need the element's state? Use `useForesight`:

```svelte
<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"

  const about = useForesight({ callback: () => fetch("/about") })
</script>

<a href="/about" {@attach about.attach}>
  {about.state.isPredicted ? "Predicted" : "About"}
</a>
```

Pass a getter (`foresight(() => options)`, `useForesight(() => options)`) when options depend on reactive state, so changes update the registration in place.

### SSR and client initialization

Importing the package and calling `useForesight` is SSR-safe. Attachments and effects only run in the browser.

The manager initializes automatically with defaults. For custom global settings, call `ForesightManager.initialize()` once in a browser entry point before mounting, or in SvelteKit's `src/hooks.client.ts`:

```ts
import { ForesightManager } from "@foresightjs/svelte"

ForesightManager.initialize({ defaultHitSlop: 20 })
```

`initialize()` uses settings only on its first call. Later changes go through `ForesightManager.instance.alterGlobalSettings()`.

## Contributing

Please see the [contributing guidelines](https://github.com/spaansba/ForesightJS/blob/main/CONTRIBUTING.md).

## License

[MIT](./LICENSE)
