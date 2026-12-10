# @foresightjs/astro

## 5.0.0

### Major Changes

- [#320](https://github.com/spaansba/ForesightJS/pull/320) [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8) - - **Breaking:** `ForesightManager.instance.register()` now returns `ForesightRegistration` (or `ForesightRegistration[]` for `NodeList`), removing `ForesightRegisterResult`. After `unregister()`, `getSnapshot()` now returns the shared `UNREGISTERED_SNAPSHOT` instead of the element's last state.
  - **Breaking:** Remove `ForesightManager.instance.updateElementOptions()` in favor of `registration.setOptions(prev => ({ ...prev, ... }))`.

### Patch Changes

- [#300](https://github.com/spaansba/ForesightJS/pull/300) [`ae203a9`](https://github.com/spaansba/ForesightJS/commit/ae203a9d04e3c624357d195bed5fa97182d78416) - Ignore empty `data-foresight-reactivate-after` and `data-foresight-hit-slop` attributes instead of parsing them as `0`, which could make a link reactivate and prefetch in a tight loop.

- [#267](https://github.com/spaansba/ForesightJS/pull/267) [`3badad5`](https://github.com/spaansba/ForesightJS/commit/3badad563ac7715938d5acbf66ca345daee59319) - The integration only cleans up the anchors it registered itself. Elements registered by other code are no longer unregistered when they detach.

- [#337](https://github.com/spaansba/ForesightJS/pull/337) [`a329c22`](https://github.com/spaansba/ForesightJS/commit/a329c22233b22a04be22a2883a19d457864db81c) - Unregister persisted links (e.g. `transition:persist` nav links) on `astro:page-load` when they now point to the current page, and re-register them when navigating away.

- [#318](https://github.com/spaansba/ForesightJS/pull/318) [`855cf43`](https://github.com/spaansba/ForesightJS/commit/855cf4372a291e543394cbb4781231227a0927e0) - `registerForesight` passes the selector's `NodeList` straight to core `register` instead of copying it into an array first.

- [#295](https://github.com/spaansba/ForesightJS/pull/295) [`9c8d118`](https://github.com/spaansba/ForesightJS/commit/9c8d118fe69a1433f676b4be6415ad0719298df2) - Skip same-page links (including `#hash` anchors) and `download` links during link registration so takeover mode does not waste trajectory scans or prefetch downloadable files.

- [#264](https://github.com/spaansba/ForesightJS/pull/264) [`b28e78a`](https://github.com/spaansba/ForesightJS/commit/b28e78a49ba4902c82085c6e40f7eb17a6a9333b) - Links added after a view transition are registered again. The integration observed the body element, which view transitions replace.

- [#314](https://github.com/spaansba/ForesightJS/pull/314) [`b391589`](https://github.com/spaansba/ForesightJS/commit/b3915897486ad8cf79ff9b5733e36635641cc84c) - Option types are derived from core `ForesightOptions`, so a new core option can no longer be silently missed by a wrapper.

- [#312](https://github.com/spaansba/ForesightJS/pull/312) [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1) - - Add an SSR-safe `createForesightRegistration(options)` helper (`register`, `unregister`, `setOptions` with functional updater support, `reactivate`, `subscribe`, `getSnapshot`) and a shared frozen `UNREGISTERED_SNAPSHOT` to `js.foresight` with content-based `meta` deduplication.
  - **Breaking:** Rename `ForesightRegisterOptionsWithoutElement` to `ForesightOptions` in `js.foresight` and re-export it directly across the framework packages.
  - Simplify the React, Vue, Svelte, and Angular wrappers to build on `createForesightRegistration`, and add TanStack-style tracked-property subscriptions to `@foresightjs/react` so components only re-render when state fields they actually read change.

- [#332](https://github.com/spaansba/ForesightJS/pull/332) [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b) - Rename the misspelled `UpdateForsightManagerSettings` type to `ForesightManagerSettingsInput`

- [#319](https://github.com/spaansba/ForesightJS/pull/319) [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839) - Rename and simplify the `ForesightManager` API:
  
  - `ForesightManager.initialize(settings)` now applies its settings on every call instead of silently ignoring them after the first
  - `alterGlobalSettings` is renamed to `setSettings`
  - `getManagerData` getter is now a `getSnapshot()` method, and its `globalSettings` field is renamed to `settings` (also on `managerData` in events)
  - `addEventListener` is renamed to `on` and returns a function that removes the listener. `removeEventListener` and `hasListeners` are removed. The `{ signal }` option still works.
  
  Framework bindings and devtools are updated to the new API.
- Updated dependencies [[`c6ae114`](https://github.com/spaansba/ForesightJS/commit/c6ae114f87d830131aa9a09f61fe979fe9d41acf), [`a06e5b1`](https://github.com/spaansba/ForesightJS/commit/a06e5b1051c4633103dc469d16864e0f0bae15d8), [`0841f84`](https://github.com/spaansba/ForesightJS/commit/0841f8405d5dd983facde723959251320f267510), [`7dfcb6f`](https://github.com/spaansba/ForesightJS/commit/7dfcb6fde69b0d9d01a1eeb00d92479ea8ed9a5a), [`0366f67`](https://github.com/spaansba/ForesightJS/commit/0366f67885e0e995fb784bd4f38e23e8c8f75691), [`a941d83`](https://github.com/spaansba/ForesightJS/commit/a941d8350a31a23902d21e1ce37740bfd3509abd), [`1acc0f7`](https://github.com/spaansba/ForesightJS/commit/1acc0f7a6b50d79757841f9db9cbe42d4268fad1), [`eee17c7`](https://github.com/spaansba/ForesightJS/commit/eee17c799cabaa3ca170846a60a5da84d762c712), [`a22db38`](https://github.com/spaansba/ForesightJS/commit/a22db38137d45b294a764ea9965f7783aa0e8273), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`57b2079`](https://github.com/spaansba/ForesightJS/commit/57b2079ec687a563064b0bc8b40d5c8b94737243), [`0791fbd`](https://github.com/spaansba/ForesightJS/commit/0791fbd736c33d7fbcd808843c02d2a4dbff3725), [`73850d8`](https://github.com/spaansba/ForesightJS/commit/73850d8af6175529b7b070f6f3fdcd4b7b5389c1), [`a330f17`](https://github.com/spaansba/ForesightJS/commit/a330f1734a0b59e6acb2b8280f622bead0e3b0c2), [`05c11ae`](https://github.com/spaansba/ForesightJS/commit/05c11ae24846294b530c9c110725fe55d5c65f03), [`e294dec`](https://github.com/spaansba/ForesightJS/commit/e294decb1cfc495fbb544ee4c8f57c703abbc724), [`9b704ed`](https://github.com/spaansba/ForesightJS/commit/9b704edc09a0179b72fa2528d2af13415f2c4f81), [`0c189f5`](https://github.com/spaansba/ForesightJS/commit/0c189f5288760c3ee9e0bdadc60df7276165031d), [`701bc65`](https://github.com/spaansba/ForesightJS/commit/701bc658ab0b5fa8301b20d6db7e7f7b77997abe), [`5397d5f`](https://github.com/spaansba/ForesightJS/commit/5397d5fae215f67c8149becb3b048b6030cbcb6a), [`61ca8a2`](https://github.com/spaansba/ForesightJS/commit/61ca8a29373f48370a5b30a3b801b5d2211df869), [`6d135ff`](https://github.com/spaansba/ForesightJS/commit/6d135ff9780a8164543d890b21df13999bedbdfa), [`1158196`](https://github.com/spaansba/ForesightJS/commit/1158196b3dbf8ad7ae9ca7173b65aa8df9caf785), [`f6762a9`](https://github.com/spaansba/ForesightJS/commit/f6762a9526e03023001d1378516b32d733721925), [`f32ad35`](https://github.com/spaansba/ForesightJS/commit/f32ad353368cd8b7ebb8b9fa1cf0e0920d96bd47), [`1f443a3`](https://github.com/spaansba/ForesightJS/commit/1f443a3c7680f923fdb4e85f355c77f969e78b28), [`643789e`](https://github.com/spaansba/ForesightJS/commit/643789e82550cdd2164f76efe9bb3bc409985c0b), [`13ea202`](https://github.com/spaansba/ForesightJS/commit/13ea20234e9123e34563bcaf99e918a395d446fe), [`a46349a`](https://github.com/spaansba/ForesightJS/commit/a46349a168b4cde94cd0bb21a4d259d5969de26c), [`92a32eb`](https://github.com/spaansba/ForesightJS/commit/92a32eb81b2d2ba5496f9507e03fa527378c782b), [`e413ea7`](https://github.com/spaansba/ForesightJS/commit/e413ea74724ff77e44926bdb7e82f771162986ac), [`dff20e4`](https://github.com/spaansba/ForesightJS/commit/dff20e48fd1b89865d16dd59d77464c88bb7c5e3), [`00e10fd`](https://github.com/spaansba/ForesightJS/commit/00e10fd25c0468ca3df17e7afe79ba933b7ba839), [`fa0c2ff`](https://github.com/spaansba/ForesightJS/commit/fa0c2ff1e4ab512235385ad51a41b006f0ff8388), [`f1642e1`](https://github.com/spaansba/ForesightJS/commit/f1642e176c882b8ffe89afca2004188e0c868775), [`8b93e04`](https://github.com/spaansba/ForesightJS/commit/8b93e044c575180779b82bb43fad8cad7559863d), [`81928d5`](https://github.com/spaansba/ForesightJS/commit/81928d5b98e3f5af3ffa327d6ad2e3b5dfe4196d), [`6608f04`](https://github.com/spaansba/ForesightJS/commit/6608f049e9c59bc86c0532091d3f3dc38a48ad60), [`19611d3`](https://github.com/spaansba/ForesightJS/commit/19611d345cd779b67655440f4ec360dc00016242), [`d7fd901`](https://github.com/spaansba/ForesightJS/commit/d7fd9016d4fe46b153af3d0a56528a6d653c2773), [`d46ef4b`](https://github.com/spaansba/ForesightJS/commit/d46ef4bab9577575d9c9f6e814b2f358645bbb83), [`369e0e5`](https://github.com/spaansba/ForesightJS/commit/369e0e5b7ae259a2c000ba9faed89712fabe814d), [`9aa50db`](https://github.com/spaansba/ForesightJS/commit/9aa50dbb219ef8422cfbeb86ac900ae4fbf8dd0d), [`677de5f`](https://github.com/spaansba/ForesightJS/commit/677de5fbc87620072da5b17d58d205dd32539b2d), [`86800a3`](https://github.com/spaansba/ForesightJS/commit/86800a3e3b07b6d6369312392422881d15a1a9a8)]:
  - js.foresight@5.0.0
  - js.foresight-devtools@5.0.0

## 1.1.0

### Minor Changes

- [#177](https://github.com/spaansba/ForesightJS/pull/177) [`4ed50c9`](https://github.com/spaansba/ForesightJS/commit/4ed50c9a690dea57c160d5ed37c1620a62f9d32c) Thanks [@spaansba](https://github.com/spaansba)! - Add `@foresightjs/astro`, an Astro integration that registers links with ForesightJS and prefetches through `astro:prefetch`. Configured like Astro's built-in prefetch, with `"foresight"` as an extra strategy next to the four native ones.

### Patch Changes

- Updated dependencies [[`4ed50c9`](https://github.com/spaansba/ForesightJS/commit/4ed50c9a690dea57c160d5ed37c1620a62f9d32c), [`13030e3`](https://github.com/spaansba/ForesightJS/commit/13030e325cb69f088ed18acdb2a9a41e9e6c8723), [`c617cc8`](https://github.com/spaansba/ForesightJS/commit/c617cc83e3dbd78eddba065b958b705677158168)]:
  - js.foresight-devtools@2.2.2
  - js.foresight@4.2.2
