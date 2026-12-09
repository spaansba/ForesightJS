---
sidebar_position: 1
keywords:
  - ForesightJS
  - JS.Foresight
  - Prefetching
  - Vue
  - Vue.js
  - "@foresightjs/vue"
  - Installation
description: Install the official Vue bindings for ForesightJS
last_updated:
  date: 2026-06-10
  author: Bart Spaans
---

# Installation

[![npm version](https://img.shields.io/npm/v/@foresightjs/vue?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/vue)
[![npm downloads](https://img.shields.io/npm/dt/@foresightjs/vue?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/@foresightjs/vue)

`@foresightjs/vue` is the official Vue 3 package for ForesightJS. It ships the [`v-foresight`](./directive.md) directive for the common case, plus the [`useForesight`](./useForesight.md) and [`useForesightEvent`](./useForesightEvent.md) composables and the [`Foresight`](./foresight-component.md) component when you want the element's prediction state.

```bash
npm install @foresightjs/vue js.foresight
# or
pnpm add @foresightjs/vue js.foresight
# or
yarn add @foresightjs/vue js.foresight
```

```ts
import { useForesight, vForesight, ForesightManager } from "@foresightjs/vue"
```

## Configuring the manager

You don't have to configure anything. The manager auto-initializes with sensible defaults the first time you register an element.

If you want to tweak global behaviour, call `ForesightManager.initialize()` once in your `main.ts`. See [Initialize the Manager](../getting-started/initialize-the-manager.md) and [Global Settings](../configuration/global-settings.md).

## Devtools

The visual [Development Tools](../debugging/devtools.md) live in their own package (`js.foresight-devtools`) and work the same regardless of framework.
