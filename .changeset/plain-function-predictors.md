---
"js.foresight": patch
---

Predictors are now plain functions instead of a module class tree. The desktop and touch predictors ship in the core chunk, only `TabPredictor` and `tabbable` stay lazy loaded.
