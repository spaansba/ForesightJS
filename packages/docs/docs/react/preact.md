---
sidebar_position: 7
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Preact
  - preact/compat
  - React
description: Use the ForesightJS React package in Preact apps through preact/compat
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

# Preact

`@foresightjs/react` works in Preact through [`preact/compat`](https://preactjs.com/guide/v10/switching-to-preact), Preact's React compatibility layer. Every hook and component in this documentation works the same way. The package's test suite runs against both React and Preact.

## Install

```bash
pnpm add @foresightjs/react js.foresight
```

## Alias React to Preact

Point `react` and `react-dom` at `preact/compat` so the package uses Preact at runtime.

With Vite, [`@preact/preset-vite`](https://github.com/preactjs/preset-vite) sets up the aliases for you. For any other Vite setup, add them yourself:

```ts title="vite.config.ts"
import { defineConfig } from "vite"

export default defineConfig({
  resolve: {
    alias: {
      react: "preact/compat",
      "react-dom/test-utils": "preact/test-utils",
      "react-dom": "preact/compat",
      "react/jsx-runtime": "preact/jsx-runtime",
    },
  },
})
```

Other bundlers take the same aliases. See [Preact's aliasing guide](https://preactjs.com/guide/v10/getting-started#aliasing-react-to-preact) for webpack, Rollup and others.

For TypeScript, map the React types to Preact as well:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "paths": {
      "react": ["./node_modules/preact/compat/"],
      "react-dom": ["./node_modules/preact/compat/"]
    }
  }
}
```

## Usage

Import from `@foresightjs/react` as in any React app:

```tsx
import { useForesight } from "@foresightjs/react"

export const PrefetchLink = ({ href }: { href: string }) => {
  const { elementRef } = useForesight<HTMLAnchorElement>({
    callback: () => fetch(href),
  })

  return (
    <a ref={elementRef} href={href}>
      Next page
    </a>
  )
}
```

Continue with the [Quick Start](./quick-start.md) for the full API.
