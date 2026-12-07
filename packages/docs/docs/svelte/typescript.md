---
keywords:
  - ForesightJS
  - JS.Foresight
  - Typescript
  - Svelte
  - SvelteKit
description: Typescript helpers for ForesightJS in Svelte
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

import TypeScriptTypes from "../\_partials/\_typescript.mdx"

# TypeScript

`@foresightjs/svelte` exports its binding types (`ForesightOptions`, `ForesightOptionsInput`, `ForesightResult`) and common core types such as `ForesightElementState`, `ForesightCallback`, and `ForesightRegisterOptionsWithoutElement`:

```ts
import type { ForesightOptions, ForesightResult } from "@foresightjs/svelte"
```

Other core types come from `js.foresight` directly:

```ts
import type { ElementBounds, ForesightRegisterResult, ForesightManagerData } from "js.foresight"
```

<TypeScriptTypes />
