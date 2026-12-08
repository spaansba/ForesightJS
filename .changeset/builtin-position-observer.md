---
"js.foresight": patch
---

Replace the `position-observer` dependency with a faster, smaller built-in position observer that batches updates per frame and avoids per-element observer churn during scrolling
