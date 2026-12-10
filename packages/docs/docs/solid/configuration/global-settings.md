---
keywords:
  - ForesightJS
  - JS.Foresight
  - Solid
  - SolidJS
  - "@foresightjs/solid"
  - configuration
  - global settings
  - ForesightManager
description: Configure global ForesightJS settings in a Solid app
last_updated:
  date: 2026-12-10
  author: Bart Spaans
---

import GlobalSettings from "../../\_partials/\_global-settings.mdx"

# Global Settings

Global settings apply to all registered elements and are configured once via `ForesightManager.initialize()` in your browser entry (`src/index.tsx`) before `render` or `hydrate`. Import `ForesightManager` from `@foresightjs/solid`.

<GlobalSettings />
