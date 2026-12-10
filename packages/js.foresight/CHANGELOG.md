# js.foresight

## 5.0.0

### Major Changes

- [#342](https://github.com/spaansba/ForesightJS/pull/342) [`a941d83`](https://github.com/spaansba/ForesightJS/commit/a941d8350a31a23902d21e1ce37740bfd3509abd) - `CallbackHitType` no longer has an optional `subType` on `touch` and `viewport` hits. Narrow on `kind` before reading `subType`.

- [#347](https://github.com/spaansba/ForesightJS/pull/347) [`a22db38`](https://github.com/spaansba/ForesightJS/commit/a22db38137d45b294a764ea9965f7783aa0e8273) - `ForesightElementState.isParked` is replaced by `lifecycle: "unregistered" | "attached" | "parked"`. Use `lifecycle === "parked"` instead of `isParked`. `isRegistered` stays, now derived from `lifecycle`.

- [#312](https://github.com/spaansba/ForesightJS/pull/312) [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1) - - Add an SSR-safe `createForesightRegistration(options)` helper (`register`, `unregister`, `setOptions` with functional updater support, `reactivate`, `subscribe`, `getSnapshot`) and a shared frozen `UNREGISTERED_SNAPSHOT` to `js.foresight` with content-based `meta` deduplication.
  - **Breaking:** Rename `ForesightRegisterOptionsWithoutElement` to `ForesightOptions` in `js.foresight` and re-export it directly across the framework packages.
  - Simplify the React, Vue, Svelte, and Angular wrappers to build on `createForesightRegistration`, and add TanStack-style tracked-property subscriptions to `@foresightjs/react` so components only re-render when state fields they actually read change.

- [#277](https://github.com/spaansba/ForesightJS/pull/277) [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a) - Removed bookkeeping that only the devtools used. `getManagerData` no longer returns `globalCallbackHits`, `eventListeners`, `activeElementCount`, `parkedElementCount` or `loadedModules`. `registerCount` is removed from `ForesightElementState`, and the `CallbackHits` and `ForesightModules` types are no longer exported. To count callback hits yourself, listen to `callbackInvoked` and read `hitType`. The devtools now count hits on their own.

- [#313](https://github.com/spaansba/ForesightJS/pull/313) [`f32ad35`](https://github.com/spaansba/ForesightJS/commit/f32ad353368cd8b7ebb8b9fa1cf0e0920d96bd47) - Remove `subscribeToBounds` and `getBounds` from `ForesightRegisterResult`. Read element geometry via `ForesightManager.instance.getElementBounds(element)` and `subscribeToElementBounds(element, listener)` instead.

- [#352](https://github.com/spaansba/ForesightJS/pull/352) [`1f443a3`](https://github.com/spaansba/ForesightJS/commit/1f443a3c7680f923fdb4e85f355c77f969e78b28) - Remove `registeredElements` from `ForesightManagerData` (`getSnapshot()` and the `managerSettingsChanged` event). The snapshot does not change when elements register or unregister, so it could not reflect them. Use `ForesightManager.instance.registeredElements` instead.

- [#304](https://github.com/spaansba/ForesightJS/pull/304) [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b) - Element state is now one explicit state machine.
  
  - `status` is now the lifecycle: `"idle" | "running" | "succeeded" | "failed"`. It replaces `isPredicted`, `isCallbackRunning` and the old `"success" | "error"` result. `isPredicted` → `status !== "idle"`, `isCallbackRunning` → `status === "running"`, old `status === "error"` → `status === "failed"`. The `callbackCompleted` event's `status` uses `"succeeded" | "failed"` too.
  - `isActive` means "a hit fires the callback now": idle, registered, enabled, not parked and not on a limited connection. It is no longer `true` while the callback runs.
  - `isLimitedConnection` moved from every element to `getManagerData.isLimitedConnection`. `createUnregisteredSnapshot()` no longer takes an argument.
  - Toggling `enabled`, parking and connection changes never change `status`. Re-enabling a finished element no longer resets it to `idle`, call `reactivate()`. The `reactivateAfter` cooldown keeps running while an element is disabled or detached.
  - `register()` returns a stable registration without the stale state spread: read state through `getSnapshot()`. It has a new `setOptions(options)` that replaces all options and does nothing once unregistered. `replaceElementOptions` is removed, and registering the same element again replaces its options and returns the same registration.
  - Data attributes: `data-status="idle|running|succeeded|failed"` replaces `data-predicted` and `data-callback-running`.
  - `unregister()` defaults to reason `"apiCall"`, and the never-emitted `"disconnected"` reason is removed.

- [#353](https://github.com/spaansba/ForesightJS/pull/353) [`13ea202`](https://github.com/spaansba/ForesightJS/commit/13ea20234e9123e34563bcaf99e918a395d446fe) - Align event field names with element state:
  
  - `callbackCompleted`: `elapsed` → `durationMs`, `errorMessage` → `error`
  - `mouseTrajectoryUpdate`: `trajectoryPositions.currentPoint` / `trajectoryPositions.predictedPoint` → flat `currentPoint` / `predictedPoint`, matching `scrollTrajectoryUpdate`

- [#332](https://github.com/spaansba/ForesightJS/pull/332) [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b) - Rename the misspelled `UpdateForsightManagerSettings` type to `ForesightManagerSettingsInput`

- [#319](https://github.com/spaansba/ForesightJS/pull/319) [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839) - Rename and simplify the `ForesightManager` API:
  
  - `ForesightManager.initialize(settings)` now applies its settings on every call instead of silently ignoring them after the first
  - `alterGlobalSettings` is renamed to `setSettings`
  - `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
  - `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.
  
  Framework bindings and devtools are updated to the new API.

- [#328](https://github.com/spaansba/ForesightJS/pull/328) [`f1642e1`](https://github.com/spaansba/ForesightJS/commit/f1642e176c882b8ffe89afca2004188e0c868775) - Data attributes are namespaced to avoid collisions with UI libraries (Radix, Base UI, Ark UI) and custom styles: `data-status` is now `data-foresight-status` and `data-active` is now `data-foresight-active`.

- [#261](https://github.com/spaansba/ForesightJS/pull/261) [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d) - Make the core smaller and simpler. The full library including dependencies goes from 45.7 kB to 38.8 kB minified (15.6 kB to 12.9 kB gzipped) and from ten chunks to seven.
  
  Breaking changes:
  
  - **`positionHistorySize` is removed.** Mouse velocity uses the positions of the last 80ms, whatever the display refresh rate.
  - **`mouseTrajectoryUpdate` no longer carries `trajectoryPositions.positions`.** `currentPoint` and `predictedPoint` are unchanged.
  - **`enableManagerLogging` is removed** together with all internal console logging.
  - **Out of range settings are clamped silently.** The console warnings are gone.
  - **Only the tab predictor is still lazy loaded on its own.** The mouse and scroll predictors ship in the desktop handler chunk and both touch predictors in the touch handler chunk.
  
  The devtools no longer show the position history slider.

- [#320](https://github.com/spaansba/ForesightJS/pull/320) [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8) - - **Breaking:** `ForesightManager.instance.register()` now returns `ForesightRegistration` (or `ForesightRegistration[]` for `NodeList`), removing `ForesightRegisterResult`. After `unregister()`, `getSnapshot()` now returns the shared `UNREGISTERED_SNAPSHOT` instead of the element's last state.
  - **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `registration.setOptions(prev => ({ ...prev, ... }))`.

### Minor Changes

- [#258](https://github.com/spaansba/ForesightJS/pull/258) [`7dfcb6f`](https://github.com/spaansba/ForesightJS/commit/7dfcb6fde69b0d9d01a1eeb00d92479ea8ed9a5a) - Callbacks receive a second argument with `hitType`, the prediction that fired them.

- [#321](https://github.com/spaansba/ForesightJS/pull/321) [`eee17c7`](https://github.com/spaansba/ForesightJS/commit/eee17c799cabaa3ca170846a60a5da84d762c712) - Elements registered without a `name` get a derived one like `Pricing`, `#checkout` or `/shoe` instead of the bare id.

- [#261](https://github.com/spaansba/ForesightJS/pull/261) [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d) - Improve mouse trajectory prediction. Velocity is now a least-squares fit over the positions of the last 80ms using the pointer event timestamps, which makes it independent of the display refresh rate and stops positions from before a pause from skewing it. The predicted reach now grows with the logarithm of the speed instead of linearly, so fast movements no longer overshoot far past their target. Replayed on recorded mouse sessions this triggers the clicked element about as early with roughly a quarter fewer wrong elements, and the predicted point is about 25% closer to where the cursor ends up.

### Patch Changes

- [#358](https://github.com/spaansba/ForesightJS/pull/358) [`c6ae114`](https://github.com/spaansba/ForesightJS/commit/c6ae114f87d830131aa9a09f61fe979fe9d41acf) - Re-check an element's lifecycle in the post-registration measure pass, so elements registered before insertion into a shadow root no longer stay parked.

- [#283](https://github.com/spaansba/ForesightJS/pull/283) [`a06e5b1`](https://github.com/spaansba/ForesightJS/commit/a06e5b1051c4633103dc469d16864e0f0bae15d8) - Measure newly registered elements in one batch after the registering task instead of inside `register()`. Registering thousands of elements while a framework inserts them (Vue function refs) no longer forces a layout per element. `getBounds()` and `isIntersectingWithViewport` now get their first values right after the registering task

- [#281](https://github.com/spaansba/ForesightJS/pull/281) [`0841f84`](https://github.com/spaansba/ForesightJS/commit/0841f8405d5dd983facde723959251320f267510) - Replace the `position-observer` dependency with a faster, smaller built-in position observer that batches updates per frame and avoids per-element observer churn during scrolling

- [#325](https://github.com/spaansba/ForesightJS/pull/325) [`0366f67`](https://github.com/spaansba/ForesightJS/commit/0366f67885e0e995fb784bd4f38e23e8c8f75691) - Re-evaluate `isLimitedConnection` when the browser fires a connection `change` event (e.g. switching from 4g to 2g or toggling data saver), instead of only on the next `register()`.

- [#366](https://github.com/spaansba/ForesightJS/pull/366) [`1acc0f7`](https://github.com/spaansba/ForesightJS/commit/1acc0f7a6b50d79757841f9db9cbe42d4268fad1) - Changing `defaultHitSlop` now applies to already registered elements that have no `hitSlop` of their own. Before, they kept the default from when they registered.

- [#326](https://github.com/spaansba/ForesightJS/pull/326) [`57b2079`](https://github.com/spaansba/ForesightJS/commit/57b2079ec687a563064b0bc8b40d5c8b94737243) - An omitted `name` is derived once per element instead of reading `textContent` again on every `setOptions`, so framework re-renders no longer walk the element's subtree.

- [#297](https://github.com/spaansba/ForesightJS/pull/297) [`0791fbd`](https://github.com/spaansba/ForesightJS/commit/0791fbd736c33d7fbcd808843c02d2a4dbff3725) - Skip scroll prediction and scroll hover checks until the first `pointermove`, so elements near the top-left corner no longer fire from the initial `(0, 0)` cursor. With `enableScrollPrediction: false`, the scroll hover check now uses the post-scroll rect and ignores elements outside the viewport.

- [#365](https://github.com/spaansba/ForesightJS/pull/365) [`a330f17`](https://github.com/spaansba/ForesightJS/commit/a330f1734a0b59e6acb2b8280f622bead0e3b0c2) - `deviceStrategyChanged` now fires after the manager switches strategy, so `getSnapshot()` inside a listener returns the new `currentDeviceStrategy`.

- [#351](https://github.com/spaansba/ForesightJS/pull/351) [`a46349a`](https://github.com/spaansba/ForesightJS/commit/a46349a168b4cde94cd0bb21a4d259d5969de26c) - Model implicit state as explicit states. Tab prediction now re-scans tabbable elements as soon as focus lands on an unknown element instead of one Tab press later, and no longer fires callbacks for the first elements on the page when the focused element is not tabbable. Devtools dropdowns close each other through the outside-click handler instead of a shared static, and the trajectory overlays drop their cached settings flags

- [#331](https://github.com/spaansba/ForesightJS/pull/331) [`e413ea7`](https://github.com/spaansba/ForesightJS/commit/e413ea74724ff77e44926bdb7e82f771162986ac) - `setSettings` replaces the settings object instead of mutating it, so earlier `getSnapshot().settings` values and `managerSettingsChanged` payloads no longer change afterwards.

- [#291](https://github.com/spaansba/ForesightJS/pull/291) [`dff20e4`](https://github.com/spaansba/ForesightJS/commit/dff20e48fd1b89865d16dd59d77464c88bb7c5e3) - Defer loading `TabPredictor` and `tabbable` (~7.4 KB minified / ~3 KB gzip) until the first `Tab` key press so mouse-only desktop users never download them

- [#301](https://github.com/spaansba/ForesightJS/pull/301) [`fa0c2ff`](https://github.com/spaansba/ForesightJS/commit/fa0c2ff1e4ab512235385ad51a41b006f0ff8388) - `alterGlobalSettings({ minimumConnectionType })` now re-evaluates `isLimitedConnection` for already registered elements instead of only affecting new registrations.

- [#296](https://github.com/spaansba/ForesightJS/pull/296) [`8b93e04`](https://github.com/spaansba/ForesightJS/commit/8b93e044c575180779b82bb43fad8cad7559863d) - Keep the DOM observer alive while an element waits on `reactivateAfter`, so an element detached during its cooldown is parked instead of reactivating and firing while detached.

- [#310](https://github.com/spaansba/ForesightJS/pull/310) [`81928d5`](https://github.com/spaansba/ForesightJS/commit/81928d5b98e3f5af3ffa327d6ad2e3b5dfe4196d) - Predictors are now plain functions instead of a module class tree. The desktop and touch predictors ship in the core chunk, only `TabPredictor` and `tabbable` stay lazy loaded.

- [#354](https://github.com/spaansba/ForesightJS/pull/354) [`6608f04`](https://github.com/spaansba/ForesightJS/commit/6608f049e9c59bc86c0532091d3f3dc38a48ad60) - Fix scroll positions going stale mid-scroll when every probed element was unobserved before the scroll probe reported.

- [#343](https://github.com/spaansba/ForesightJS/pull/343) [`19611d3`](https://github.com/spaansba/ForesightJS/commit/19611d345cd779b67655440f4ec360dc00016242) - Internal: the position observer now keeps all per-element visibility state in one record, so hiding or unobserving an element clears it in one step. No behavior change.

- [#345](https://github.com/spaansba/ForesightJS/pull/345) [`d7fd901`](https://github.com/spaansba/ForesightJS/commit/d7fd9016d4fe46b153af3d0a56528a6d653c2773) - The latest pointer event is no longer held after the prediction frame runs.

- [#350](https://github.com/spaansba/ForesightJS/pull/350) [`d46ef4b`](https://github.com/spaansba/ForesightJS/commit/d46ef4bab9577575d9c9f6e814b2f358645bbb83) - `createForesightRegistration` no longer polls the manager to detect an external unregister. The manager now pushes state changes and release (displacement or unregister from anywhere) to the owning registration, so a bound registration always reflects the manager without lazy reconciliation.

- [#330](https://github.com/spaansba/ForesightJS/pull/330) [`9aa50db`](https://github.com/spaansba/ForesightJS/commit/9aa50dbb219ef8422cfbeb86ac900ae4fbf8dd0d) - `ForesightManager.getSnapshot()` returns the same object until settings, device strategy or connection state change, so it is safe to use with `useSyncExternalStore`.

- [#268](https://github.com/spaansba/ForesightJS/pull/268) [`677de5f`](https://github.com/spaansba/ForesightJS/commit/677de5fbc87620072da5b17d58d205dd32539b2d) - `unregister()` on a `register()` result no longer removes a later registration of the same element after the element was unregistered and registered again.

## 4.3.0

### Minor Changes

- [#226](https://github.com/spaansba/ForesightJS/pull/226) [`5b6cc9c`](https://github.com/spaansba/ForesightJS/commit/5b6cc9c593958668e41ad9fb63bf81ada24958be) Thanks [@spaansba](https://github.com/spaansba)! - Add `ForesightRegister` module augmentation to type metadata across registration options, callbacks, events, devtools, and framework bindings without generics. Export `ForesightMeta`, which preserves `Record<string, unknown>` when no metadata type is registered.

### Patch Changes

- [#222](https://github.com/spaansba/ForesightJS/pull/222) [`88bd7db`](https://github.com/spaansba/ForesightJS/commit/88bd7db116ef1064358621157c8ac587f103bd15) Thanks [@spaansba](https://github.com/spaansba)! - Fix handlers and predictors connecting after a lazy load that was superseded: a device switch (touch to mouse) or touch strategy change mid-load, a teardown mid-load, or a tab/scroll prediction setting turned off mid-load.

- [#220](https://github.com/spaansba/ForesightJS/pull/220) [`65993e3`](https://github.com/spaansba/ForesightJS/commit/65993e30a9add8a425905acc307c6d0a1cf36350) Thanks [@spaansba](https://github.com/spaansba)! - Fix `reactivate()` activating elements on a limited connection or while detached from the DOM, and a double reactivation timer when an element reconnects mid-cooldown.

- [#221](https://github.com/spaansba/ForesightJS/pull/221) [`9dd3681`](https://github.com/spaansba/ForesightJS/commit/9dd3681d4106b04db5cc3bbb586f5970c1a3030b) Thanks [@spaansba](https://github.com/spaansba)! - Add `ForesightManager.replaceElementOptions`, which resets omitted options to their defaults. The framework integrations now use it, so removing a prop (e.g. `enabled={false}` to no `enabled`) resets that option instead of keeping its old value.

- [#210](https://github.com/spaansba/ForesightJS/pull/210) [`c99854e`](https://github.com/spaansba/ForesightJS/commit/c99854edba4224e49684eb99bcb423bdb0ae7694) Thanks [@spaansba](https://github.com/spaansba)! - Fix tab prediction not reconnecting after the manager goes idle (e.g. after all elements unregister on client-side navigation).

- [#224](https://github.com/spaansba/ForesightJS/pull/224) [`8da4323`](https://github.com/spaansba/ForesightJS/commit/8da43231bc85fda172b1b67686ee5b907cca2df7) Thanks [@spaansba](https://github.com/spaansba)! - Fix an element unregistered while its callback runs getting its `data-*` attributes back, and the late completion unobserving or reactivating a later re-registration of the same element.

## 4.2.2

### Patch Changes

- [#175](https://github.com/spaansba/ForesightJS/pull/175) [`13030e3`](https://github.com/spaansba/ForesightJS/commit/13030e325cb69f088ed18acdb2a9a41e9e6c8723) Thanks [@spaansba](https://github.com/spaansba)! - Refactor settings dispatch so each handler reacts to its own setting changes via `onSettingsChanged`, instead of the manager reaching into handler internals.

- [#179](https://github.com/spaansba/ForesightJS/pull/179) [`c617cc8`](https://github.com/spaansba/ForesightJS/commit/c617cc83e3dbd78eddba065b958b705677158168) Thanks [@spaansba](https://github.com/spaansba)! - Treat unknown `navigator.connection.effectiveType` values as unlimited instead of limited, so browsers reporting a new connection type (e.g. a future "5g") no longer silently disable all registered elements. Data saver still counts as limited.

## 4.2.1

### Patch Changes

- [#168](https://github.com/spaansba/ForesightJS/pull/168) [`dfb88f3`](https://github.com/spaansba/ForesightJS/commit/dfb88f34994ffc551cdb639ede59b77bb3a6bb98) Thanks [@spaansba](https://github.com/spaansba)! - Fix lazy predictor connects leaking global listeners when a handler disconnects mid-import. `DesktopHandler.connectTabPredictor`/`connectScrollPredictor` and `TouchDeviceHandler.setTouchPredictor` now re-check `isConnected` after the dynamic `import()` resolves, so a predictor whose handler disconnected during loading no longer attaches `keydown`/`focusin`/`pointerdown` listeners that never get aborted.

- [#158](https://github.com/spaansba/ForesightJS/pull/158) [`8250ad8`](https://github.com/spaansba/ForesightJS/commit/8250ad8cbf269a1e4f5f5d1cdc0303faef729b8c) Thanks [@spaansba](https://github.com/spaansba)! - `CircularBuffer` now exposes `peekWriteSlot()` for zero-allocation slot reuse and drops the unused `getFirstLast()` tuple accessor in favor of `getFirst()`/`getLast()`.

- [#163](https://github.com/spaansba/ForesightJS/pull/163) [`53ef414`](https://github.com/spaansba/ForesightJS/commit/53ef414c857fba10e6e2582ed7521a97befb364b) Thanks [@spaansba](https://github.com/spaansba)! - Drop 4 redundant `if (!this.isSetup)` guards around `initializeGlobalListeners()`. The method already self-guards on `isSetup`, so the outer checks were dead weight.

- [#167](https://github.com/spaansba/ForesightJS/pull/167) [`21f066a`](https://github.com/spaansba/ForesightJS/commit/21f066a7be24bb111dd8e2d87208598c6e358edd) Thanks [@spaansba](https://github.com/spaansba)! - Store event listeners in a `Set` instead of an array. Iterating a `Set` during `emit` means a listener that unsubscribes another mid-dispatch no longer causes the next listener to be skipped, and registration now dedupes like the DOM `addEventListener`.

- [#171](https://github.com/spaansba/ForesightJS/pull/171) [`31d9222`](https://github.com/spaansba/ForesightJS/commit/31d9222dd0f34187400696837e50446242603645) Thanks [@spaansba](https://github.com/spaansba)! - Derive `ForesightEvent` from `keyof ForesightEventMap` instead of hand-duplicating the event names, so adding an event to the map no longer requires updating the union in lockstep.

- [#159](https://github.com/spaansba/ForesightJS/pull/159) [`1de7d1c`](https://github.com/spaansba/ForesightJS/commit/1de7d1cbe9594c95690fc9f2e5d08a303b0f6deb) Thanks [@spaansba](https://github.com/spaansba)! - Skip building the `callbackInvoked` and `callbackCompleted` event payloads when no one is subscribed. Both emits now sit behind a `hasListeners` guard, avoiding a per-callback object allocation and, for `callbackCompleted`, the `activeElementCount` scan that fed its `wasLastActiveElement` field.

- [#174](https://github.com/spaansba/ForesightJS/pull/174) [`f1e06e6`](https://github.com/spaansba/ForesightJS/commit/f1e06e654df59dbc122604cdc6c977fa8348501d) Thanks [@spaansba](https://github.com/spaansba)! - Element state and bounds subscriber `Set`s are now created on first subscribe instead of eagerly at registration. Headless and plain-JS usage that registers elements but never subscribes to reactive state (the common case outside the framework wrappers) no longer allocates two empty `Set`s per element.

- [#166](https://github.com/spaansba/ForesightJS/pull/166) [`ef09598`](https://github.com/spaansba/ForesightJS/commit/ef095981f78e22d64d5d218a9ca4d020fe062c7b) Thanks [@spaansba](https://github.com/spaansba)! - Simplify `loadedPredictors.mouse` to a constant since `mousePredictor` is never null.

- [#157](https://github.com/spaansba/ForesightJS/pull/157) [`502cb8d`](https://github.com/spaansba/ForesightJS/commit/502cb8dae1ceb806345d42342574c1dc7c2e156b) Thanks [@spaansba](https://github.com/spaansba)! - Register the global `pointermove` listener as passive, letting the browser dispatch high-frequency pointer events without treating them as cancelable. Reduces main-thread scheduling pressure during fast mouse movement and scrolling.

- [#162](https://github.com/spaansba/ForesightJS/pull/162) [`b6c50f1`](https://github.com/spaansba/ForesightJS/commit/b6c50f1cade92e337cd6a29a30f809330d70dc65) Thanks [@spaansba](https://github.com/spaansba)! - Remove unused `CircularBuffer` members (`clear`, `size`, `isFull`, `isEmpty`) that were only referenced by tests.

- [#170](https://github.com/spaansba/ForesightJS/pull/170) [`8dc9f8e`](https://github.com/spaansba/ForesightJS/commit/8dc9f8e143ae0afb864ea4df9b56e4eb90dd59b5) Thanks [@spaansba](https://github.com/spaansba)! - The mouse trajectory scan now iterates a precomputed set of scannable elements (on-screen, active, not yet predicted) instead of walking the full registry and re-checking those flags every pointer move. Membership is kept in sync on registration, state changes, and unregistration. Cost now scales with the number of visible elements rather than the total registered, so pages with many registered but few on-screen elements run the per-frame scan dramatically faster with no change at small element counts.

- [#164](https://github.com/spaansba/ForesightJS/pull/164) [`4dd5947`](https://github.com/spaansba/ForesightJS/commit/4dd5947b0dc72aa469b8e68b32e6c589307c2358) Thanks [@spaansba](https://github.com/spaansba)! - Extract `scheduleReactivateTimeout` to remove three copy-pasted reactivation-timeout `setTimeout` blocks, mirroring the existing `clearReactivateTimeout`.

- [#169](https://github.com/spaansba/ForesightJS/pull/169) [`b46a3fd`](https://github.com/spaansba/ForesightJS/commit/b46a3fd824989ee8d156815d89e1e01a4dba6f8c) Thanks [@spaansba](https://github.com/spaansba)! - `ScrollPredictor` no longer caches a `"none"` scroll direction for the whole `handlePositionChange` batch. A non-moving element (e.g. `position:fixed`) returning `"none"` used to poison the cached direction and silently disable scroll prefetch for every later element that actually moved. The direction is now only locked in once a real direction is found.

- [#161](https://github.com/spaansba/ForesightJS/pull/161) [`ab0798f`](https://github.com/spaansba/ForesightJS/commit/ab0798fa528ac89b947c654e4ea554a72dfad406) Thanks [@spaansba](https://github.com/spaansba)! - `predictNextScrollPosition` now writes into a caller-owned `out` point instead of allocating a new one per call, matching `predictNextMousePosition`. `ScrollPredictor` reuses a single predicted-point object across the batch, removing the per-scroll-batch allocation.

- [#174](https://github.com/spaansba/ForesightJS/pull/174) [`5cbefa6`](https://github.com/spaansba/ForesightJS/commit/5cbefa6ef2761aaf6af7e9cf3193d3adf02079fe) Thanks [@spaansba](https://github.com/spaansba)! - `applySettingsChanges` now returns just the changed-settings array instead of that array plus six hand-wired side-effect booleans. `alterGlobalSettings` derives a `Set` of changed keys and checks `changed.has(...)`, so adding a setting no longer means keeping a parallel flag struct in sync in three places.

- [#173](https://github.com/spaansba/ForesightJS/pull/173) [`51cd5fd`](https://github.com/spaansba/ForesightJS/commit/51cd5fd979f76b96363324213bd5a2fc5b623957) Thanks [@spaansba](https://github.com/spaansba)! - Share a base factory between `createElementInternal` and `createUnregisteredSnapshot` so the full `ForesightElementState` field list is only written once, preventing the snapshot from silently drifting when a field is added.

- [#174](https://github.com/spaansba/ForesightJS/pull/174) [`f1e06e6`](https://github.com/spaansba/ForesightJS/commit/f1e06e654df59dbc122604cdc6c977fa8348501d) Thanks [@spaansba](https://github.com/spaansba)! - Share a single frozen empty `meta` object across element states instead of allocating a fresh `{}` per element. The state snapshot is immutable and `meta` is never mutated in place, so registered elements without a `meta` and unregistered snapshots now reuse one object.
