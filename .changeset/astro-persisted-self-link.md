---
"@foresightjs/astro": patch
---

Unregister persisted links (e.g. `transition:persist` nav links) on `astro:page-load` when they now point to the current page, and re-register them when navigating away.
