---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v5
  - React
  - "@foresightjs/react"
description: Upgrading @foresightjs/react to ForesightJS v5
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import MigratingV5Core from "../_partials/_migrating-v5-core.mdx"

# Migrating to v5

`@foresightjs/react` 2.0 requires `js.foresight` v5, so upgrade them together. The hook and component API is unchanged, but the reactive state follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`, and `registerCount` and `isLimitedConnection` are removed.

```bash
npm install @foresightjs/react@latest js.foresight@5
```

```diff
- const { elementRef, isPredicted, isCallbackRunning } = useForesight({ callback })
+ const { elementRef, status } = useForesight({ callback })
+ const isPredicted = status !== "idle"
+ const isCallbackRunning = status === "running"
```

<MigratingV5Core />
