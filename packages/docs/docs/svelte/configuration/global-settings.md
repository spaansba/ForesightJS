---
keywords:
  - ForesightJS
  - JS.Foresight
  - Svelte
  - SvelteKit
  - "@foresightjs/svelte"
  - configuration
  - global settings
  - ForesightManager
description: Configure global ForesightJS settings in a Svelte app
last_updated:
  date: 2026-12-07
  author: Bart Spaans
---

import GlobalSettings from "../../\_partials/\_global-settings.mdx"

# Global Settings

Global settings apply to all registered elements and are configured once via `ForesightManager.instance.setSettings()` in a browser entry point, or `src/hooks.client.ts` in SvelteKit. Import `ForesightManager` from `@foresightjs/svelte`.

<GlobalSettings />
