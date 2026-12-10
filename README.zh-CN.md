# [ForesightJS](https://foresightjs.com/)

[English](README.md) | **简体中文**

[![npm version](https://img.shields.io/npm/v/js.foresight?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)
[![npm downloads](https://img.shields.io/npm/dt/js.foresight?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)
[![Bundle Size](https://img.shields.io/bundlejs/size/js.foresight?style=flat&colorA=000000&colorB=000000)](https://bundlejs.com/?q=js.foresight)
[![GitHub stars](https://img.shields.io/github/stars/spaansba/ForesightJS?style=flat&logo=github&logoColor=white&colorA=000000&colorB=000000)](https://github.com/spaansba/ForesightJS)
[![Best of JS](https://img.shields.io/endpoint?url=https://bestofjs-serverless.now.sh/api/project-badge?fullName=spaansba%2FForesightJS%26since=daily&style=flat&colorA=000000&colorB=000000)](https://bestofjs.org/projects/foresightjs)

ForesightJS 是一个轻量级的 JavaScript 库，通过预测用户意图，在内容被需要之前就进行预取。它比悬停（hover）预取启动得更早，比视口（viewport）预取加载得更少，并且对键盘用户同样有效。它无需任何配置即可开箱即用，同时为桌面端和移动端提供不同的预测策略。

### [Playground](https://foresightjs.com/)

![](https://github.com/user-attachments/assets/f5650c63-4489-4878-bd72-d8954c6a739b)
_在上面的 GIF 中，[ForesightJS DevTools](https://foresightjs.com/docs/debugging/devtools) 处于开启状态。通常情况下，用户看不到 ForesightJS 的任何行为，只能感受到预取带来的更快的感知速度。_

## 快速开始

选择你使用的框架：

<details>
<summary><b>React</b> · <code>@foresightjs/react</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/react js.foresight
```

```tsx
import { useForesight } from "@foresightjs/react"

function PrefetchButton() {
  const { elementRef } = useForesight<HTMLButtonElement>({
    callback: () => console.log("prefetch logic here"),
  })

  return <button ref={elementRef}>Prefetch</button>
}
```

[React 文档](https://foresightjs.com/docs/react/quick-start) · [Next.js](https://foresightjs.com/docs/react/nextjs) · [React Router](https://foresightjs.com/docs/react/react-router) · [TanStack Router](https://foresightjs.com/docs/react/tanstack-router)

</details>

<details>
<summary><b>Preact</b> · <code>@foresightjs/react</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/react js.foresight
```

通过 `preact/compat` 使用（[`@preact/preset-vite`](https://github.com/preactjs/preset-vite) 会自动配置别名），用法与 React 完全相同。

[Preact 文档](https://foresightjs.com/docs/react/preact)

</details>

<details>
<summary><b>Vue</b> · <code>@foresightjs/vue</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/vue js.foresight
```

```html
<script setup lang="ts">
  import { vForesight } from "@foresightjs/vue"
</script>

<template>
  <button v-foresight="() => console.log('prefetch logic here')">Prefetch</button>
</template>
```

[Vue 文档](https://foresightjs.com/docs/vue/quick-start) · [Nuxt](https://foresightjs.com/docs/vue/nuxt)

</details>

<details>
<summary><b>Angular</b> · <code>@foresightjs/angular</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/angular js.foresight
```

```ts
import { Component } from "@angular/core"
import { ForesightDirective } from "@foresightjs/angular"

@Component({
  selector: "app-nav",
  standalone: true,
  imports: [ForesightDirective],
  template: `<button [fsForesight]="prefetch">Prefetch</button>`,
})
export class NavComponent {
  readonly prefetch = () => console.log("prefetch logic here")
}
```

[Angular 文档](https://foresightjs.com/docs/angular/quick-start)

</details>

<details>
<summary><b>Astro</b> · <code>@foresightjs/astro</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/astro js.foresight
```

```js
// astro.config.mjs
import { defineConfig } from "astro/config"
import foresight from "@foresightjs/astro"

export default defineConfig({
  integrations: [foresight({ prefetchAll: true, defaultStrategy: "foresight" })],
})
```

现在，每个内部链接都会在预测到用户意图时被预取。[Astro 文档](https://foresightjs.com/docs/astro/quick-start)

</details>

<details>
<summary><b>Svelte</b> · <code>@foresightjs/svelte</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/svelte js.foresight
```

```svelte
<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
</script>

<button {@attach foresight({ callback: () => console.log("prefetch logic here") })}>
  Prefetch
</button>
```

[Svelte 文档](https://foresightjs.com/docs/svelte/quick-start) · [SvelteKit](https://foresightjs.com/docs/svelte/sveltekit)

</details>

<details>
<summary><b>Solid</b> · <code>@foresightjs/solid</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/solid js.foresight
```

```tsx
import { foresight } from "@foresightjs/solid"

export const PrefetchButton = () => (
  <button ref={foresight({ callback: () => console.log("prefetch logic here") })}>Prefetch</button>
)
```

[Solid 文档](https://foresightjs.com/docs/solid/quick-start) · [Solid Router](https://foresightjs.com/docs/solid/solid-router)

</details>

<details>
<summary><b>Lit</b> · <code>@foresightjs/lit</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/lit js.foresight
```

```ts
import { LitElement, html } from "lit"
import { customElement } from "lit/decorators.js"
import { foresight } from "@foresightjs/lit"

@customElement("prefetch-button")
class PrefetchButton extends LitElement {
  render() {
    return html`
      <button ${foresight({ callback: () => console.log("prefetch logic here") })}>Prefetch</button>
    `
  }
}
```

[Lit 文档](https://foresightjs.com/docs/lit/quick-start)

</details>

<details>
<summary><b>JavaScript</b> · <code>js.foresight</code></summary>
<br>

与框架无关的核心包，可在任何项目中使用。

```bash
pnpm add js.foresight
```

```js
import { ForesightManager } from "js.foresight"

ForesightManager.instance.register({
  element: document.querySelector("#my-button"),
  callback: () => console.log("prefetch logic here"),
})
```

[JavaScript 文档](https://foresightjs.com/docs/getting-started/quick-start)

</details>

使用其他框架？请参阅[其他框架](https://foresightjs.com/docs/other-frameworks)，了解如何在核心包之上构建你自己的轻量绑定。分享其他框架/包的集成非常受欢迎！

## 预测策略

ForesightJS 根据设备类型采用不同的预测策略：

**桌面端/键盘用户**：[鼠标轨迹预测](https://foresightjs.com/docs/getting-started/prediction-strategies#mouse-prediction)、[键盘导航跟踪](https://foresightjs.com/docs/getting-started/prediction-strategies#keyboard-prediction)，以及[基于滚动的预取](https://foresightjs.com/docs/getting-started/prediction-strategies#scroll-prediction)。

**移动设备**：视口进入检测和触摸开始事件（可通过 [`touchDeviceStrategy`](https://foresightjs.com/docs/configuration/global-settings#touchdevicestrategy) 配置）。[了解更多](https://foresightjs.com/docs/getting-started/prediction-strategies#touch-device-users)

## 配置

ForesightJS 无需任何设置即可开箱即用，但如果需要，也可以进行[全局](https://foresightjs.com/docs/configuration/global-settings)配置和按[元素](https://foresightjs.com/docs/configuration/registration-options)配置。

## 开发工具

ForesightJS 提供专门的[开发工具](https://github.com/spaansba/ForesightJS/tree/main/packages/js.foresight-devtools)，基于 [Foresight 事件](https://foresightjs.com/docs/events)构建，帮助你理解并调优 foresight 在你的应用中的工作方式。这个独立的开发包可以实时可视化鼠标轨迹预测、元素边界和回调执行情况。

```bash
pnpm add js.foresight-devtools
```

更多详情请参阅[开发工具文档](https://foresightjs.com/docs/debugging/devtools)。

# 贡献

请参阅[贡献指南](/CONTRIBUTING.md)
