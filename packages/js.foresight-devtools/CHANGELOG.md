# js.foresight-devtools

## 5.0.0

### Major Changes

- [#338](https://github.com/spaansba/ForesightJS/pull/338) [`05c11ae`](https://github.com/spaansba/ForesightJS/commit/05c11ae24846294b530c9c110725fe55d5c65f03) - Align the `ForesightDevtools` API with `ForesightManager`:
  
  - `alterDevtoolsSettings` is renamed to `setSettings`
  - The public mutable `devtoolsSettings` field is replaced by a `getSnapshot()` method that returns `{ settings }`
  - `DebuggerBooleanSettingKeys` is removed. Use the newly exported `ShowKey` instead (`ShowSettings` and `ForesightDevtoolsData` are exported too)
  - `initialize()` is now typed `ForesightDevtools | null` and returns `null` outside the browser. `ForesightDevtools.instance` throws there

- [#304](https://github.com/spaansba/ForesightJS/pull/304) [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b) - Element state is now one explicit state machine.
  
  - `status` is now the lifecycle: `"idle" | "running" | "succeeded" | "failed"`. It replaces `isPredicted`, `isCallbackRunning` and the old `"success" | "error"` result. `isPredicted` → `status !== "idle"`, `isCallbackRunning` → `status === "running"`, old `status === "error"` → `status === "failed"`. The `callbackCompleted` event's `status` uses `"succeeded" | "failed"` too.
  - `isActive` means "a hit fires the callback now": idle, registered, enabled, not parked and not on a limited connection. It is no longer `true` while the callback runs.
  - `isLimitedConnection` moved from every element to `getManagerData.isLimitedConnection`. `createUnregisteredSnapshot()` no longer takes an argument.
  - Toggling `enabled`, parking and connection changes never change `status`. Re-enabling a finished element no longer resets it to `idle`, call `reactivate()`. The `reactivateAfter` cooldown keeps running while an element is disabled or detached.
  - `register()` returns a stable registration without the stale state spread: read state through `getSnapshot()`. It has a new `setOptions(options)` that replaces all options and does nothing once unregistered. `replaceElementOptions` is removed, and registering the same element again replaces its options and returns the same registration.
  - Data attributes: `data-status="idle|running|succeeded|failed"` replaces `data-predicted` and `data-callback-running`.
  - `unregister()` defaults to reason `"apiCall"`, and the never-emitted `"disconnected"` reason is removed.

- [#261](https://github.com/spaansba/ForesightJS/pull/261) [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d) - Make the core smaller and simpler. The full library including dependencies goes from 45.7 kB to 38.8 kB minified (15.6 kB to 12.9 kB gzipped) and from ten chunks to seven.
  
  Breaking changes:
  
  - **`positionHistorySize` is removed.** Mouse velocity uses the positions of the last 80ms, whatever the display refresh rate.
  - **`mouseTrajectoryUpdate` no longer carries `trajectoryPositions.positions`.** `currentPoint` and `predictedPoint` are unchanged.
  - **`enableManagerLogging` is removed** together with all internal console logging.
  - **Out of range settings are clamped silently.** The console warnings are gone.
  - **Only the tab predictor is still lazy loaded on its own.** The mouse and scroll predictors ship in the desktop handler chunk and both touch predictors in the touch handler chunk.
  
  The devtools no longer show the position history slider.

### Minor Changes

- [#341](https://github.com/spaansba/ForesightJS/pull/341) [`0c189f5`](https://github.com/spaansba/ForesightJS/commit/0c189f5288760c3ee9e0bdadc60df7276165031d) - Add `ForesightDevtools.instance.highlight(message?)` to pulse the minimized control panel and show an optional message in the pill. Does nothing when the panel is open or hidden.

- [#322](https://github.com/spaansba/ForesightJS/pull/322) [`f6762a9`](https://github.com/spaansba/ForesightJS/commit/f6762a9526e03023001d1378516b32d733721925) - Add a `reset` button to the Settings tab header whenever settings differ from their initial values, reverting both manager settings and DevTools `show` flags back to their initial state. Initial settings are also preserved across tab switches.

### Patch Changes

- [#347](https://github.com/spaansba/ForesightJS/pull/347) [`a22db38`](https://github.com/spaansba/ForesightJS/commit/a22db38137d45b294a764ea9965f7783aa0e8273) - `ForesightElementState.isParked` is replaced by `lifecycle: "unregistered" | "attached" | "parked"`. Use `lifecycle === "parked"` instead of `isParked`. `isRegistered` stays, now derived from `lifecycle`.

- [#348](https://github.com/spaansba/ForesightJS/pull/348) [`e294dec`](https://github.com/spaansba/ForesightJS/commit/e294decb1cfc495fbb544ee4c8f57c703abbc724) - Control panel state is now modeled as explicit view and touch-warning states, so highlight state can no longer linger after the panel is opened.

- [#359](https://github.com/spaansba/ForesightJS/pull/359) [`9b704ed`](https://github.com/spaansba/ForesightJS/commit/9b704edc09a0179b72fa2528d2af13415f2c4f81) - Element and log details now open in a bottom pane instead of expanding inline, which fixes rows overlapping or leaving gaps in the virtualized element list. Setting rows are clickable as a whole, the panel uses a sans font with monospace only for JSON and setting keys, and opening or minimizing the panel animates again.

- [#327](https://github.com/spaansba/ForesightJS/pull/327) [`701bc65`](https://github.com/spaansba/ForesightJS/commit/701bc658ab0b5fa8301b20d6db7e7f7b77997abe) - The element "limited" badge now follows connection changes instead of only updating on `managerSettingsChanged`.

- [#277](https://github.com/spaansba/ForesightJS/pull/277) [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a) - Removed bookkeeping that only the devtools used. `getManagerData` no longer returns `globalCallbackHits`, `eventListeners`, `activeElementCount`, `parkedElementCount` or `loadedModules`. `registerCount` is removed from `ForesightElementState`, and the `CallbackHits` and `ForesightModules` types are no longer exported. To count callback hits yourself, listen to `callbackInvoked` and read `hitType`. The devtools now count hits on their own.

- [#283](https://github.com/spaansba/ForesightJS/pull/283) [`61ca8a2`](https://github.com/spaansba/ForesightJS/commit/61ca8a29373f48370a5b30a3b801b5d2211df869) - Faster devtools with many elements: the elements tab only renders visible rows (10,000 elements went from over a million DOM nodes to under 50,000), page overlays no longer write to the DOM while scrolling or force a layout per element, animations are compositor-only, and hidden overlays no longer process updates

- [#275](https://github.com/spaansba/ForesightJS/pull/275) [`6d135ff`](https://github.com/spaansba/ForesightJS/commit/6d135ff9780a8164543d890b21df13999bedbdfa) - Redesigned the control panel to match the overlays: monospace layout, real setting keys as labels and text actions in place of icons. Dropdown menus now open at the right spot.

- [#346](https://github.com/spaansba/ForesightJS/pull/346) [`1158196`](https://github.com/spaansba/ForesightJS/commit/1158196b3dbf8ad7ae9ca7173b65aa8df9caf785) - Reactivate countdown derives its remaining time from the element state and callback completion time instead of tracking its own copy

- [#353](https://github.com/spaansba/ForesightJS/pull/353) [`13ea202`](https://github.com/spaansba/ForesightJS/commit/13ea20234e9123e34563bcaf99e918a395d446fe) - Align event field names with element state:
  
  - `callbackCompleted`: `elapsed` → `durationMs`, `errorMessage` → `error`
  - `mouseTrajectoryUpdate`: `trajectoryPositions.currentPoint` / `trajectoryPositions.predictedPoint` → flat `currentPoint` / `predictedPoint`, matching `scrollTrajectoryUpdate`

- [#351](https://github.com/spaansba/ForesightJS/pull/351) [`a46349a`](https://github.com/spaansba/ForesightJS/commit/a46349a168b4cde94cd0bb21a4d259d5969de26c) - Model implicit state as explicit states. Tab prediction now re-scans tabbable elements as soon as focus lands on an unknown element instead of one Tab press later, and no longer fires callbacks for the first elements on the page when the focused element is not tabbable. Devtools dropdowns close each other through the outside-click handler instead of a shared static, and the trajectory overlays drop their cached settings flags

- [#319](https://github.com/spaansba/ForesightJS/pull/319) [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839) - Rename and simplify the `ForesightManager` API:
  
  - `ForesightManager.initialize(settings)` now applies its settings on every call instead of silently ignoring them after the first
  - `alterGlobalSettings` is renamed to `setSettings`
  - `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
  - `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.
  
  Framework bindings and devtools are updated to the new API.

- [#320](https://github.com/spaansba/ForesightJS/pull/320) [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8) - - **Breaking:** `ForesightManager.instance.register()` now returns `ForesightRegistration` (or `ForesightRegistration[]` for `NodeList`), removing `ForesightRegisterResult`. After `unregister()`, `getSnapshot()` now returns the shared `UNREGISTERED_SNAPSHOT` instead of the element's last state.
  - **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `registration.setOptions(prev => ({ ...prev, ... }))`.
- Updated dependencies [[`c6ae114`](https://github.com/spaansba/ForesightJS/commit/c6ae114f87d830131aa9a09f61fe979fe9d41acf), [`a06e5b1`](https://github.com/spaansba/ForesightJS/commit/a06e5b1051c4633103dc469d16864e0f0bae15d8), [`0841f84`](https://github.com/spaansba/ForesightJS/commit/0841f8405d5dd983facde723959251320f267510), [`7dfcb6f`](https://github.com/spaansba/ForesightJS/commit/7dfcb6fde69b0d9d01a1eeb00d92479ea8ed9a5a), [`0366f67`](https://github.com/spaansba/ForesightJS/commit/0366f67885e0e995fb784bd4f38e23e8c8f75691), [`a941d83`](https://github.com/spaansba/ForesightJS/commit/a941d8350a31a23902d21e1ce37740bfd3509abd), [`1acc0f7`](https://github.com/spaansba/ForesightJS/commit/1acc0f7a6b50d79757841f9db9cbe42d4268fad1), [`eee17c7`](https://github.com/spaansba/ForesightJS/commit/eee17c799cabaa3ca170846a60a5da84d762c712), [`a22db38`](https://github.com/spaansba/ForesightJS/commit/a22db38137d45b294a764ea9965f7783aa0e8273), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`57b2079`](https://github.com/spaansba/ForesightJS/commit/57b2079ec687a563064b0bc8b40d5c8b94737243), [`0791fbd`](https://github.com/spaansba/ForesightJS/commit/0791fbd736c33d7fbcd808843c02d2a4dbff3725), [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1), [`a330f17`](https://github.com/spaansba/ForesightJS/commit/a330f1734a0b59e6acb2b8280f622bead0e3b0c2), [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a), [`f32ad35`](https://github.com/spaansba/ForesightJS/commit/f32ad353368cd8b7ebb8b9fa1cf0e0920d96bd47), [`1f443a3`](https://github.com/spaansba/ForesightJS/commit/1f443a3c7680f923fdb4e85f355c77f969e78b28), [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b), [`13ea202`](https://github.com/spaansba/ForesightJS/commit/13ea20234e9123e34563bcaf99e918a395d446fe), [`a46349a`](https://github.com/spaansba/ForesightJS/commit/a46349a168b4cde94cd0bb21a4d259d5969de26c), [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b), [`e413ea7`](https://github.com/spaansba/ForesightJS/commit/e413ea74724ff77e44926bdb7e82f771162986ac), [`dff20e4`](https://github.com/spaansba/ForesightJS/commit/dff20e48fd1b89865d16dd59d77464c88bb7c5e3), [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839), [`fa0c2ff`](https://github.com/spaansba/ForesightJS/commit/fa0c2ff1e4ab512235385ad51a41b006f0ff8388), [`f1642e1`](https://github.com/spaansba/ForesightJS/commit/f1642e176c882b8ffe89afca2004188e0c868775), [`8b93e04`](https://github.com/spaansba/ForesightJS/commit/8b93e044c575180779b82bb43fad8cad7559863d), [`81928d5`](https://github.com/spaansba/ForesightJS/commit/81928d5b98e3f5af3ffa327d6ad2e3b5dfe4196d), [`6608f04`](https://github.com/spaansba/ForesightJS/commit/6608f049e9c59bc86c0532091d3f3dc38a48ad60), [`19611d3`](https://github.com/spaansba/ForesightJS/commit/19611d345cd779b67655440f4ec360dc00016242), [`d7fd901`](https://github.com/spaansba/ForesightJS/commit/d7fd9016d4fe46b153af3d0a56528a6d653c2773), [`d46ef4b`](https://github.com/spaansba/ForesightJS/commit/d46ef4bab9577575d9c9f6e814b2f358645bbb83), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`9aa50db`](https://github.com/spaansba/ForesightJS/commit/9aa50dbb219ef8422cfbeb86ac900ae4fbf8dd0d), [`677de5f`](https://github.com/spaansba/ForesightJS/commit/677de5fbc87620072da5b17d58d205dd32539b2d), [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8)]:
  - js.foresight@5.0.0

## 2.2.3

### Patch Changes

- [#226](https://github.com/spaansba/ForesightJS/pull/226) [`5b6cc9c`](https://github.com/spaansba/ForesightJS/commit/5b6cc9c593958668e41ad9fb63bf81ada24958be) Thanks [@spaansba](https://github.com/spaansba)! - Add `ForesightRegister` module augmentation to type metadata across registration options, callbacks, events, devtools, and framework bindings without generics. Export `ForesightMeta`, which preserves `Record<string, unknown>` when no metadata type is registered.
- Updated dependencies [[`88bd7db`](https://github.com/spaansba/ForesightJS/commit/88bd7db116ef1064358621157c8ac587f103bd15), [`65993e3`](https://github.com/spaansba/ForesightJS/commit/65993e30a9add8a425905acc307c6d0a1cf36350), [`9dd3681`](https://github.com/spaansba/ForesightJS/commit/9dd3681d4106b04db5cc3bbb586f5970c1a3030b), [`c99854e`](https://github.com/spaansba/ForesightJS/commit/c99854edba4224e49684eb99bcb423bdb0ae7694), [`5b6cc9c`](https://github.com/spaansba/ForesightJS/commit/5b6cc9c593958668e41ad9fb63bf81ada24958be), [`8da4323`](https://github.com/spaansba/ForesightJS/commit/8da43231bc85fda172b1b67686ee5b907cca2df7)]:
  - js.foresight@4.3.0

## 2.2.2

### Patch Changes

- [#177](https://github.com/spaansba/ForesightJS/pull/177) [`4ed50c9`](https://github.com/spaansba/ForesightJS/commit/4ed50c9a690dea57c160d5ed37c1620a62f9d32c) Thanks [@spaansba](https://github.com/spaansba)! - Show overlays for elements that were registered before the devtools first rendered (for example when devtools is lazy-loaded). The initial element sync now runs in `firstUpdated`, once the overlay container exists.

- Updated dependencies [[`13030e3`](https://github.com/spaansba/ForesightJS/commit/13030e325cb69f088ed18acdb2a9a41e9e6c8723), [`c617cc8`](https://github.com/spaansba/ForesightJS/commit/c617cc83e3dbd78eddba065b958b705677158168)]:
  - js.foresight@4.2.2

## 2.2.1

### Patch Changes

- [#167](https://github.com/spaansba/ForesightJS/pull/167) [`21f066a`](https://github.com/spaansba/ForesightJS/commit/21f066a7be24bb111dd8e2d87208598c6e358edd) Thanks [@spaansba](https://github.com/spaansba)! - Store event listeners in a `Set` instead of an array. Iterating a `Set` during `emit` means a listener that unsubscribes another mid-dispatch no longer causes the next listener to be skipped, and registration now dedupes like the DOM `addEventListener`.

- [#172](https://github.com/spaansba/ForesightJS/pull/172) [`17469e6`](https://github.com/spaansba/ForesightJS/commit/17469e6687dc37a7cfd9a0139b4b6e1cf646d199) Thanks [@spaansba](https://github.com/spaansba)! - Element overlays no longer force a compositor layer per overlay (`will-change: transform`) and name labels no longer use `backdrop-filter: blur`. On pages with many visible elements this kept hundreds of GPU layers alive and re-sampled a blur every frame, saturating the compositor and making the mouse trajectory line visibly lag behind the cursor. Labels now use a more opaque background so they stay readable without the blur.

- Updated dependencies [[`dfb88f3`](https://github.com/spaansba/ForesightJS/commit/dfb88f34994ffc551cdb639ede59b77bb3a6bb98), [`8250ad8`](https://github.com/spaansba/ForesightJS/commit/8250ad8cbf269a1e4f5f5d1cdc0303faef729b8c), [`53ef414`](https://github.com/spaansba/ForesightJS/commit/53ef414c857fba10e6e2582ed7521a97befb364b), [`21f066a`](https://github.com/spaansba/ForesightJS/commit/21f066a7be24bb111dd8e2d87208598c6e358edd), [`31d9222`](https://github.com/spaansba/ForesightJS/commit/31d9222dd0f34187400696837e50446242603645), [`1de7d1c`](https://github.com/spaansba/ForesightJS/commit/1de7d1cbe9594c95690fc9f2e5d08a303b0f6deb), [`f1e06e6`](https://github.com/spaansba/ForesightJS/commit/f1e06e654df59dbc122604cdc6c977fa8348501d), [`ef09598`](https://github.com/spaansba/ForesightJS/commit/ef095981f78e22d64d5d218a9ca4d020fe062c7b), [`502cb8d`](https://github.com/spaansba/ForesightJS/commit/502cb8dae1ceb806345d42342574c1dc7c2e156b), [`b6c50f1`](https://github.com/spaansba/ForesightJS/commit/b6c50f1cade92e337cd6a29a30f809330d70dc65), [`8dc9f8e`](https://github.com/spaansba/ForesightJS/commit/8dc9f8e143ae0afb864ea4df9b56e4eb90dd59b5), [`4dd5947`](https://github.com/spaansba/ForesightJS/commit/4dd5947b0dc72aa469b8e68b32e6c589307c2358), [`b46a3fd`](https://github.com/spaansba/ForesightJS/commit/b46a3fd824989ee8d156815d89e1e01a4dba6f8c), [`ab0798f`](https://github.com/spaansba/ForesightJS/commit/ab0798fa528ac89b947c654e4ea554a72dfad406), [`5cbefa6`](https://github.com/spaansba/ForesightJS/commit/5cbefa6ef2761aaf6af7e9cf3193d3adf02079fe), [`51cd5fd`](https://github.com/spaansba/ForesightJS/commit/51cd5fd979f76b96363324213bd5a2fc5b623957), [`f1e06e6`](https://github.com/spaansba/ForesightJS/commit/f1e06e654df59dbc122604cdc6c977fa8348501d)]:
  - js.foresight@4.2.1
