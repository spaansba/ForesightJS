---
"js.foresight-devtools": major
---

Align the `ForesightDevtools` API with `ForesightManager`:

- `alterDevtoolsSettings` is renamed to `setSettings`
- The public mutable `devtoolsSettings` field is replaced by a `getSnapshot()` method that returns `{ settings }`
- `DebuggerBooleanSettingKeys` is removed. Use the newly exported `ShowKey` instead (`ShowSettings` and `ForesightDevtoolsData` are exported too)
- `initialize()` is now typed `ForesightDevtools | null` and returns `null` outside the browser. `ForesightDevtools.instance` throws there
