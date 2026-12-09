---
"js.foresight": major
---

Mirrored data attributes are renamed to `data-foresight-status` and `data-foresight-active` so they no longer overwrite or delete an app's own `data-status` / `data-active`. Update CSS selectors like `[data-status="succeeded"]` to `[data-foresight-status="succeeded"]`.
