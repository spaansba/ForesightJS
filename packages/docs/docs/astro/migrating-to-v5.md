---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v5
  - Astro
  - "@foresightjs/astro"
description: Upgrading @foresightjs/astro to ForesightJS v5
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import MigratingV5Core from "../_partials/_migrating-v5-core.mdx"

# Migrating to v5

`@foresightjs/astro` requires `js.foresight` v5 and `js.foresight-devtools` v3, so upgrade them together. The integration options are unchanged. Remove `positionHistorySize` and `enableManagerLogging` if you pass them as global settings, and update any CSS that targets `data-predicted` or `data-callback-running`, see below.

```bash
npm install @foresightjs/astro@latest js.foresight@5 js.foresight-devtools@3
```

<MigratingV5Core />
