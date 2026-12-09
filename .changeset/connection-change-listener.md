---
"js.foresight": patch
---

Re-evaluate `isLimitedConnection` when the browser fires a connection `change` event (e.g. switching from 4g to 2g or toggling data saver), instead of only on the next `register()`.
