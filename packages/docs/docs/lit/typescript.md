---
keywords:
  - ForesightJS
  - JS.Foresight
  - Typescript
  - Lit
  - Web Components
description: Typescript helpers for ForesightJS in Lit
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import TypeScriptTypes from "../\_partials/\_typescript.mdx"

# TypeScript

`@foresightjs/lit` exports its binding types (`ForesightOptions`, `ForesightOptionsInput`) and common core types such as `ForesightElementState` and `ForesightCallback`:

```ts
import type { ForesightOptions, ForesightOptionsInput } from "@foresightjs/lit"
```

Other core types come from `js.foresight` directly:

```ts
import type { ElementBounds, ForesightRegistration, ForesightManagerData } from "js.foresight"
```

<TypeScriptTypes />
