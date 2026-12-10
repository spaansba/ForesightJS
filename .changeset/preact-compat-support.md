---
"@foresightjs/react": patch
---

Works with Preact through `preact/compat`. A conditionally rendered element now registers with its latest options under Preact, where it previously registered with the options from the previous render.
