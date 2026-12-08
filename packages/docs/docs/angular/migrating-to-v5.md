---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v5
  - Angular
  - "@foresightjs/angular"
description: Upgrading @foresightjs/angular to ForesightJS v5
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import MigratingV5Core from "../_partials/_migrating-v5-core.mdx"

# Migrating to v5

`@foresightjs/angular` 2.0 requires `js.foresight` v5, so upgrade them together. The directive, component and service API is unchanged, but the state they expose follows the new core state below: `isPredicted` and `isCallbackRunning` are gone in favor of `status`. `@angular/common` is now a peer dependency, which every Angular app already has.

```bash
npm install @foresightjs/angular@latest js.foresight@5
```

<MigratingV5Core />
