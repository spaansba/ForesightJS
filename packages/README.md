# Packages

This directory contains all packages in the ForesightJS monorepo.

## Core Packages

### [js.foresight](./js.foresight/)

The core ForesightJS library. A lightweight JavaScript/TypeScript library that predicts user intent based on mouse movements, scroll behavior, and keyboard navigation.

**Published as:** `js.foresight` on npm

### [js.foresight-devtools](./js.foresight-devtools/)

Visual development tools for ForesightJS. Provides an overlay system with trajectory visualization, element bounds, and runtime controls for tuning prediction parameters.

**Published as:** `js.foresight-devtools` on npm

## Framework Packages

### [foresightjs-react](./foresightjs-react/)

Official React bindings: the `useForesight` and `useForesightEvent` hooks plus the `Foresight` component. Registers elements with the `ForesightManager` from React components and exposes their reactive prediction state.

**Published as:** `@foresightjs/react` on npm

### [foresightjs-vue](./foresightjs-vue/)

Official Vue 3 bindings: the `v-foresight` directive, the `useForesight` and `useForesightEvent` composables plus the `Foresight` component.

**Published as:** `@foresightjs/vue` on npm

### [foresightjs-angular](./foresightjs-angular/)

Official Angular bindings: the `[fsForesight]` directive, `ForesightService`, `injectForesightEvent`, and the `ForesightComponent` wrapper.

**Published as:** `@foresightjs/angular` on npm

### [foresightjs-astro](./foresightjs-astro/)

Official Astro integration: adds `foresight` as a prefetch strategy alongside Astro's native four, configured like Astro's built-in prefetch. Includes the `<ForesightLink>` component, per-link data attributes, and the `registerForesight` client API.

**Published as:** `@foresightjs/astro` on npm

### [foresightjs-svelte](./foresightjs-svelte/)

Official Svelte 5 bindings: the `foresight` attachment, `useForesight` for reactive element state, and `useForesightEvent`. Supports SvelteKit and SSR.

**Published as:** `@foresightjs/svelte` on npm

### [foresightjs-solid](./foresightjs-solid/)

Official Solid 2.0 bindings: the `foresight` ref directive, `useForesight` for reactive element state, and `useForesightEvent`. SSR-safe.

**Published as:** `@foresightjs/solid` on npm

### [foresightjs-lit](./foresightjs-lit/)

Official Lit bindings: the `foresight` element directive, `ForesightController` for reactive element state, and `ForesightEventController`. Works inside shadow DOM.

**Published as:** `@foresightjs/lit` on npm

## Development Packages

### [devpage-framework](./devpage-framework/) · [devpage-nextjs](./devpage-nextjs/) · [devpage-astro](./devpage-astro/)

Development environments for testing and debugging ForesightJS against each framework. Used by maintainers for live testing with immediate feedback. `devpage-framework` runs the React, Vue, Angular, Svelte, Solid, and Lit demos on a single page, sharing one `ForesightManager` singleton. Toggle between them with one click.

### [docs](./docs/)

Docusaurus documentation site for ForesightJS. Contains comprehensive guides, API documentation, and interactive examples.

**Live at:** [foresightjs.com](https://foresightjs.com)
