---
"@foresightjs/astro": patch
---

Skip same-page links (including `#hash` anchors) and `download` links during link registration so takeover mode does not waste trajectory scans or prefetch downloadable files.
