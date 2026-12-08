---
keywords:
  - ForesightJS
  - migration
  - upgrade
  - v5

description: Upgrading from ForesightJS v4 to v5
last_updated:
  date: 2026-12-08
  author: Bart Spaans
---

import MigratingV5Core from "./_partials/_migrating-v5-core.mdx"

# Migrating to v5

v5 turns element state into one explicit lifecycle, makes the core smaller and the mouse prediction more accurate. Upgrade `js.foresight` together with `js.foresight-devtools` if you use it, since devtools v3 requires core v5.

```bash
npm install js.foresight@5 js.foresight-devtools@3
```

<MigratingV5Core />
