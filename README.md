# [ForesightJS](https://foresightjs.com/)

**English** | [简体中文](README.zh-CN.md)

[![npm version](https://img.shields.io/npm/v/js.foresight?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)
[![npm downloads](https://img.shields.io/npm/dt/js.foresight?style=flat&colorA=000000&colorB=000000)](https://www.npmjs.com/package/js.foresight)
[![Bundle Size](https://img.shields.io/bundlejs/size/js.foresight?style=flat&colorA=000000&colorB=000000)](https://bundlejs.com/?q=js.foresight)
[![GitHub stars](https://img.shields.io/github/stars/spaansba/ForesightJS?style=flat&logo=github&logoColor=white&colorA=000000&colorB=000000)](https://github.com/spaansba/ForesightJS)
[![Best of JS](https://img.shields.io/endpoint?url=https://bestofjs-serverless.now.sh/api/project-badge?fullName=spaansba%2FForesightJS%26since=daily&style=flat&colorA=000000&colorB=000000)](https://bestofjs.org/projects/foresightjs)

ForesightJS is a lightweight JavaScript library that predicts user intent to prefetch content before it's needed. It starts earlier than hover prefetching, loads less than viewport prefetching, and works for keyboard users. It works completely out of the box without configuration, supporting both desktop and mobile devices with different prediction strategies.

### [Playground](https://foresightjs.com/)

![](https://github.com/user-attachments/assets/f5650c63-4489-4878-bd72-d8954c6a739b)
_In the GIF above, the [ForesightJS DevTools](https://foresightjs.com/docs/debugging/devtools) are enabled. Normally, users won't see anything that ForesightJS does except the increased perceived speed from early prefetching._

## Quick Start

Pick your framework:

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

[React docs](https://foresightjs.com/docs/react/quick-start) · [Next.js](https://foresightjs.com/docs/react/nextjs) · [React Router](https://foresightjs.com/docs/react/react-router) · [TanStack Router](https://foresightjs.com/docs/react/tanstack-router)

</details>

<details>
<summary><b>Preact</b> · <code>@foresightjs/react</code> (NEW)</summary>
<br>

```bash
pnpm add @foresightjs/react js.foresight
```

Works through `preact/compat` ([`@preact/preset-vite`](https://github.com/preactjs/preset-vite) sets up the aliases). Then use it exactly like React.

[Preact docs](https://foresightjs.com/docs/react/preact)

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

[Vue docs](https://foresightjs.com/docs/vue/quick-start) · [Nuxt](https://foresightjs.com/docs/vue/nuxt)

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

[Angular docs](https://foresightjs.com/docs/angular/quick-start)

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

Every internal link is now prefetched when intent is predicted. [Astro docs](https://foresightjs.com/docs/astro/quick-start)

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

[Svelte docs](https://foresightjs.com/docs/svelte/quick-start) · [SvelteKit](https://foresightjs.com/docs/svelte/sveltekit)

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

[Solid docs](https://foresightjs.com/docs/solid/quick-start) · [Solid Router](https://foresightjs.com/docs/solid/solid-router)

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

[Lit docs](https://foresightjs.com/docs/lit/quick-start)

</details>

<details>
<summary><b>JavaScript</b> · <code>js.foresight</code></summary>
<br>

The framework-agnostic core, usable in any project.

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

[JavaScript docs](https://foresightjs.com/docs/getting-started/quick-start)

</details>

Using another framework? See [Other Frameworks](https://foresightjs.com/docs/other-frameworks) for how to build your own thin binding on top of the core. Sharing integrations for other frameworks/packages is highly appreciated!

## Prediction Strategies

ForesightJS uses different prediction strategies depending on the device type:

**Desktop/Keyboard Users**: [Mouse trajectory prediction](https://foresightjs.com/docs/getting-started/prediction-strategies#mouse-prediction), [keyboard navigation tracking](https://foresightjs.com/docs/getting-started/prediction-strategies#keyboard-prediction), and [scroll-based prefetching](https://foresightjs.com/docs/getting-started/prediction-strategies#scroll-prediction).

**Mobile Devices**: Viewport enter detection and touch start events (configurable via [`touchDeviceStrategy`](https://foresightjs.com/docs/configuration/global-settings#touchdevicestrategy)). [Read more](https://foresightjs.com/docs/getting-started/prediction-strategies#touch-device-users)

## Configuration

ForesightJS works out of the box with no setup required, but it can be configured both [globally](https://foresightjs.com/docs/configuration/global-settings) and per [element](https://foresightjs.com/docs/configuration/registration-options) if needed.

## Development Tools

ForesightJS has dedicated [Development Tools](https://github.com/spaansba/ForesightJS/tree/main/packages/js.foresight-devtools) created with [Foresight Events](https://foresightjs.com/docs/events) that help you understand and tune how foresight is working in your application. This standalone development package provides real-time visualization of mouse trajectory predictions, element bounds, and callback execution.

```bash
pnpm add js.foresight-devtools
```

See the [development tools documentation](https://foresightjs.com/docs/debugging/devtools) for more details.

# Contributing

Please see the [contributing guidelines](/CONTRIBUTING.md)
