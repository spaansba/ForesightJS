---
sidebar_position: 1
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Svelte
  - SvelteKit
  - "@foresightjs/svelte"
  - Installation
description: Install the official Svelte bindings for ForesightJS
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

# Installation

[![npm version](https://img.shields.io/npm/v/@foresightjs/svelte?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/svelte)
[![npm downloads](https://img.shields.io/npm/dt/@foresightjs/svelte?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/svelte)

`@foresightjs/svelte` is the official Svelte 5 package for ForesightJS. It ships the [`foresight`](./foresight.md) attachment for the common case, plus [`useForesight`](./useForesight.md) when you want the element's prediction state and [`useForesightEvent`](./useForesightEvent.md) for manager events.

```bash
npm install @foresightjs/svelte js.foresight
# or
pnpm add @foresightjs/svelte js.foresight
# or
yarn add @foresightjs/svelte js.foresight
```

```ts
import { foresight, useForesight, ForesightManager } from "@foresightjs/svelte"
```

Requires Svelte 5.29 or later (for [attachments](https://svelte.dev/docs/svelte/@attach)). Svelte 4 is not supported.

## Configuring the manager

You don't have to configure anything. The manager auto-initializes with sensible defaults the first time you register an element.

If you want to tweak global behaviour, call `ForesightManager.initialize()` once in a browser entry point, or in `src/hooks.client.ts` in SvelteKit. See [Initialize the Manager](../getting-started/initialize-the-manager.md) and [Global Settings](../configuration/global-settings.md).

## SSR

Importing the package and calling `useForesight` or `useForesightEvent` is SSR-safe. Attachments and effects only run in the browser, so server-rendered markup has the unregistered state until the element mounts. There is no need to disable SvelteKit SSR.

## Devtools

The visual [Development Tools](../debugging/devtools.md) live in their own package (`js.foresight-devtools`) and work the same regardless of framework.
