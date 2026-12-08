---
"@foresightjs/astro": patch
---

Ignore empty `data-foresight-reactivate-after` and `data-foresight-hit-slop` attributes instead of parsing them as `0`, which could make a link reactivate and prefetch in a tight loop.
