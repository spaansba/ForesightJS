---
"js.foresight": major
---

Remove `subscribeToBounds` and `getBounds` from `ForesightRegisterResult`. Read element geometry via `ForesightManager.instance.getElementBounds(element)` and `subscribeToElementBounds(element, listener)` instead.
