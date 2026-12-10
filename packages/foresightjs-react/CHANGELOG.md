# @foresightjs/react

## 5.0.0

### Major Changes

- [#312](https://github.com/spaansba/ForesightJS/pull/312) [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1) - - Add an SSR-safe `createForesightRegistration(options)` helper (`register`, `unregister`, `setOptions` with functional updater support, `reactivate`, `subscribe`, `getSnapshot`) and a shared frozen `UNREGISTERED_SNAPSHOT` to `js.foresight` with content-based `meta` deduplication.
  - **Breaking:** Rename `ForesightRegisterOptionsWithoutElement` to `ForesightOptions` in `js.foresight` and re-export it directly across the framework packages.
  - Simplify the React, Vue, Svelte, and Angular wrappers to build on `createForesightRegistration`, and add TanStack-style tracked-property subscriptions to `@foresightjs/react` so components only re-render when state fields they actually read change.

- [#304](https://github.com/spaansba/ForesightJS/pull/304) [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b) - Element state is now one explicit state machine.
  
  - `status` is now the lifecycle: `"idle" | "running" | "succeeded" | "failed"`. It replaces `isPredicted`, `isCallbackRunning` and the old `"success" | "error"` result. `isPredicted` → `status !== "idle"`, `isCallbackRunning` → `status === "running"`, old `status === "error"` → `status === "failed"`. The `callbackCompleted` event's `status` uses `"succeeded" | "failed"` too.
  - `isActive` means "a hit fires the callback now": idle, registered, enabled, not parked and not on a limited connection. It is no longer `true` while the callback runs.
  - `isLimitedConnection` moved from every element to `getManagerData.isLimitedConnection`. `createUnregisteredSnapshot()` no longer takes an argument.
  - Toggling `enabled`, parking and connection changes never change `status`. Re-enabling a finished element no longer resets it to `idle`, call `reactivate()`. The `reactivateAfter` cooldown keeps running while an element is disabled or detached.
  - `register()` returns a stable registration without the stale state spread: read state through `getSnapshot()`. It has a new `setOptions(options)` that replaces all options and does nothing once unregistered. `replaceElementOptions` is removed, and registering the same element again replaces its options and returns the same registration.
  - Data attributes: `data-status="idle|running|succeeded|failed"` replaces `data-predicted` and `data-callback-running`.
  - `unregister()` defaults to reason `"apiCall"`, and the never-emitted `"disconnected"` reason is removed.

- [#316](https://github.com/spaansba/ForesightJS/pull/316) [`6326b31`](https://github.com/spaansba/ForesightJS/commit/6326b314daca6fe304edc674ce965a54b18dc46f) - **Breaking:** Remove the deprecated `UseForesightOptions` and `UseForesightResult` (React) / `UseForesightReturn` (Vue) type aliases. Use `ForesightOptions` and `ForesightResult` instead.

### Minor Changes

- [#258](https://github.com/spaansba/ForesightJS/pull/258) [`7dfcb6f`](https://github.com/spaansba/ForesightJS/commit/7dfcb6fde69b0d9d01a1eeb00d92479ea8ed9a5a) - Callbacks receive a second argument with `hitType`, the prediction that fired them.

- [#277](https://github.com/spaansba/ForesightJS/pull/277) [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a) - Removed bookkeeping that only the devtools used. `getManagerData` no longer returns `globalCallbackHits`, `eventListeners`, `activeElementCount`, `parkedElementCount` or `loadedModules`. `registerCount` is removed from `ForesightElementState`, and the `CallbackHits` and `ForesightModules` types are no longer exported. To count callback hits yourself, listen to `callbackInvoked` and read `hitType`. The devtools now count hits on their own.

- [#357](https://github.com/spaansba/ForesightJS/pull/357) [`d5d0b83`](https://github.com/spaansba/ForesightJS/commit/d5d0b833a298b29d4153609672f9c6aee9f9dfce) - `useForesight` (React, Vue, Svelte), the Vue `Foresight` slot, `ForesightService.register` and the Angular directive and component now expose `reactivate`, which makes a settled element fire again without waiting for `reactivateAfter`. Useful when a reused element's target changes, like a pagination link whose `href` updates.

### Patch Changes

- [#332](https://github.com/spaansba/ForesightJS/pull/332) [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b) - Rename the misspelled `UpdateForsightManagerSettings` type to `ForesightManagerSettingsInput`

- [#319](https://github.com/spaansba/ForesightJS/pull/319) [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839) - Rename and simplify the `ForesightManager` API:
  
  - `ForesightManager.initialize(settings)` now applies its settings on every call instead of silently ignoring them after the first
  - `alterGlobalSettings` is renamed to `setSettings`
  - `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
  - `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.
  
  Framework bindings and devtools are updated to the new API.

- [#355](https://github.com/spaansba/ForesightJS/pull/355) [`6c83fd5`](https://github.com/spaansba/ForesightJS/commit/6c83fd585e62750f8e1791312b2ebda5b10ace52) - Works with Preact through `preact/compat`. A conditionally rendered element now registers with its latest options under Preact, where it previously registered with the options from the previous render.

- [#363](https://github.com/spaansba/ForesightJS/pull/363) [`13614a2`](https://github.com/spaansba/ForesightJS/commit/13614a20e496d049d1e4762ea1b49163dcd7f776) - `<Foresight as={Comp}>` now unregisters the element when `Comp` stops rendering the node the ref points to, instead of keeping the detached element registered.

- [#364](https://github.com/spaansba/ForesightJS/pull/364) [`121c2c7`](https://github.com/spaansba/ForesightJS/commit/121c2c71151e37f4234a369df1b8f6e489a3ad03) - `useForesight` state fields read outside render (e.g. in event handlers) now return the latest element state instead of the value from the last render.

- [#269](https://github.com/spaansba/ForesightJS/pull/269) [`28e1be2`](https://github.com/spaansba/ForesightJS/commit/28e1be2c062ced8f7100b04dc6fc117b36ab5b83) - `meta` and `hitSlop` changes are detected by deep equality instead of JSON, so changes to circular `meta` values are applied.

- [#299](https://github.com/spaansba/ForesightJS/pull/299) [`067b2fa`](https://github.com/spaansba/ForesightJS/commit/067b2fa941ad0aaaa213b359f5a477f70f7a4272) - `<Foresight as="...">` now honors React 19 ref cleanup functions: a consumer callback ref that returns a cleanup has it called on detach instead of being called with `null`.

- [#329](https://github.com/spaansba/ForesightJS/pull/329) [`7c47022`](https://github.com/spaansba/ForesightJS/commit/7c470222cb93968ae96b561efd0e59f794293594) - An inline `ref` on `<Foresight as="...">` no longer unregisters and re-registers the element on every parent render.

- [#349](https://github.com/spaansba/ForesightJS/pull/349) [`b3047eb`](https://github.com/spaansba/ForesightJS/commit/b3047eb719414b476352eb77d75848c25d6f7a6a) - Internal: the tracked state store models its subscription as an explicit `detached | waiting | attached` state instead of three loosely coupled variables. Once attached, effects no longer re-diff the snapshot on every render.

- [#287](https://github.com/spaansba/ForesightJS/pull/287) [`e9ec783`](https://github.com/spaansba/ForesightJS/commit/e9ec783251734dc222c49f9328cfa51e9256ea02) - Preserve the `"use client"` directive at the top of the published bundle for React Server Component consumers (e.g., Next.js App Router).

- [#334](https://github.com/spaansba/ForesightJS/pull/334) [`4d8f71f`](https://github.com/spaansba/ForesightJS/commit/4d8f71f81e3c2ca0a13719e660f98fbfa003dfe7) - Elements stay registered under React 18 `StrictMode`. The simulated effect remount unregistered the element, and React 18 never re-attaches the ref to register it again.
- Updated dependencies [[`c6ae114`](https://github.com/spaansba/ForesightJS/commit/c6ae114f87d830131aa9a09f61fe979fe9d41acf), [`a06e5b1`](https://github.com/spaansba/ForesightJS/commit/a06e5b1051c4633103dc469d16864e0f0bae15d8), [`0841f84`](https://github.com/spaansba/ForesightJS/commit/0841f8405d5dd983facde723959251320f267510), [`7dfcb6f`](https://github.com/spaansba/ForesightJS/commit/7dfcb6fde69b0d9d01a1eeb00d92479ea8ed9a5a), [`0366f67`](https://github.com/spaansba/ForesightJS/commit/0366f67885e0e995fb784bd4f38e23e8c8f75691), [`a941d83`](https://github.com/spaansba/ForesightJS/commit/a941d8350a31a23902d21e1ce37740bfd3509abd), [`1acc0f7`](https://github.com/spaansba/ForesightJS/commit/1acc0f7a6b50d79757841f9db9cbe42d4268fad1), [`eee17c7`](https://github.com/spaansba/ForesightJS/commit/eee17c799cabaa3ca170846a60a5da84d762c712), [`a22db38`](https://github.com/spaansba/ForesightJS/commit/a22db38137d45b294a764ea9965f7783aa0e8273), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`57b2079`](https://github.com/spaansba/ForesightJS/commit/57b2079ec687a563064b0bc8b40d5c8b94737243), [`0791fbd`](https://github.com/spaansba/ForesightJS/commit/0791fbd736c33d7fbcd808843c02d2a4dbff3725), [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1), [`a330f17`](https://github.com/spaansba/ForesightJS/commit/a330f1734a0b59e6acb2b8280f622bead0e3b0c2), [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a), [`f32ad35`](https://github.com/spaansba/ForesightJS/commit/f32ad353368cd8b7ebb8b9fa1cf0e0920d96bd47), [`1f443a3`](https://github.com/spaansba/ForesightJS/commit/1f443a3c7680f923fdb4e85f355c77f969e78b28), [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b), [`13ea202`](https://github.com/spaansba/ForesightJS/commit/13ea20234e9123e34563bcaf99e918a395d446fe), [`a46349a`](https://github.com/spaansba/ForesightJS/commit/a46349a168b4cde94cd0bb21a4d259d5969de26c), [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b), [`e413ea7`](https://github.com/spaansba/ForesightJS/commit/e413ea74724ff77e44926bdb7e82f771162986ac), [`dff20e4`](https://github.com/spaansba/ForesightJS/commit/dff20e48fd1b89865d16dd59d77464c88bb7c5e3), [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839), [`fa0c2ff`](https://github.com/spaansba/ForesightJS/commit/fa0c2ff1e4ab512235385ad51a41b006f0ff8388), [`f1642e1`](https://github.com/spaansba/ForesightJS/commit/f1642e176c882b8ffe89afca2004188e0c868775), [`8b93e04`](https://github.com/spaansba/ForesightJS/commit/8b93e044c575180779b82bb43fad8cad7559863d), [`81928d5`](https://github.com/spaansba/ForesightJS/commit/81928d5b98e3f5af3ffa327d6ad2e3b5dfe4196d), [`6608f04`](https://github.com/spaansba/ForesightJS/commit/6608f049e9c59bc86c0532091d3f3dc38a48ad60), [`19611d3`](https://github.com/spaansba/ForesightJS/commit/19611d345cd779b67655440f4ec360dc00016242), [`d7fd901`](https://github.com/spaansba/ForesightJS/commit/d7fd9016d4fe46b153af3d0a56528a6d653c2773), [`d46ef4b`](https://github.com/spaansba/ForesightJS/commit/d46ef4bab9577575d9c9f6e814b2f358645bbb83), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`9aa50db`](https://github.com/spaansba/ForesightJS/commit/9aa50dbb219ef8422cfbeb86ac900ae4fbf8dd0d), [`677de5f`](https://github.com/spaansba/ForesightJS/commit/677de5fbc87620072da5b17d58d205dd32539b2d), [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8)]:
  - js.foresight@5.0.0

## 1.0.1

### Patch Changes

- [#221](https://github.com/spaansba/ForesightJS/pull/221) [`9dd3681`](https://github.com/spaansba/ForesightJS/commit/9dd3681d4106b04db5cc3bbb586f5970c1a3030b) Thanks [@spaansba](https://github.com/spaansba)! - Add `ForesightManager.replaceElementOptions`, which resets omitted options to their defaults. The framework integrations now use it, so removing a prop (e.g. `enabled={false}` to no `enabled`) resets that option instead of keeping its old value.
- Updated dependencies [[`88bd7db`](https://github.com/spaansba/ForesightJS/commit/88bd7db116ef1064358621157c8ac587f103bd15), [`65993e3`](https://github.com/spaansba/ForesightJS/commit/65993e30a9add8a425905acc307c6d0a1cf36350), [`9dd3681`](https://github.com/spaansba/ForesightJS/commit/9dd3681d4106b04db5cc3bbb586f5970c1a3030b), [`c99854e`](https://github.com/spaansba/ForesightJS/commit/c99854edba4224e49684eb99bcb423bdb0ae7694), [`5b6cc9c`](https://github.com/spaansba/ForesightJS/commit/5b6cc9c593958668e41ad9fb63bf81ada24958be), [`8da4323`](https://github.com/spaansba/ForesightJS/commit/8da43231bc85fda172b1b67686ee5b907cca2df7)]:
  - js.foresight@4.3.0
