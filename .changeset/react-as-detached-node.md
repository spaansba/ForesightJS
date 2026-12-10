---
"@foresightjs/react": patch
---

`<Foresight as={Comp}>` now unregisters the element when `Comp` stops rendering the node the ref points to, instead of keeping the detached element registered.
