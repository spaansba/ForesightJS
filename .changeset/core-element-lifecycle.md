---
"js.foresight": major
"js.foresight-devtools": patch
---

`ForesightElementState.isParked` is replaced by `lifecycle: "unregistered" | "attached" | "parked"`. Use `lifecycle === "parked"` instead of `isParked`. `isRegistered` stays, now derived from `lifecycle`.
