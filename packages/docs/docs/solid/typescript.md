---
keywords:
  - ForesightJS
  - JS.Foresight
  - Typescript
  - Solid
  - SolidJS
description: Typescript helpers for ForesightJS in Solid
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import TypeScriptTypes from "../\_partials/\_typescript.mdx"

# TypeScript

`@foresightjs/solid` exports its binding types (`ForesightOptions`, `ForesightOptionsInput`, `ForesightRef`, `ForesightResult`) and common core types such as `ForesightElementState` and `ForesightCallback`:

```ts
import type { ForesightOptions, ForesightResult } from "@foresightjs/solid"
```

Other core types come from `js.foresight` directly:

```ts
import type { ElementBounds, ForesightRegistration, ForesightManagerData } from "js.foresight"
```

<TypeScriptTypes />
