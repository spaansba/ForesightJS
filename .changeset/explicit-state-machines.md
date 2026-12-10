---
"js.foresight": patch
"js.foresight-devtools": patch
---

Model implicit state as explicit states. Tab prediction now re-scans tabbable elements as soon as focus lands on an unknown element instead of one Tab press later, and no longer fires callbacks for the first elements on the page when the focused element is not tabbable. Devtools dropdowns close each other through the outside-click handler instead of a shared static, and the trajectory overlays drop their cached settings flags
