export interface ForesightRegister {}

export type ForesightMeta = ForesightRegister extends { meta: infer Meta extends object }
  ? Meta
  : // oxlint-disable-next-line typescript/no-restricted-types -- public default fallback when ForesightRegister is not augmented
    Record<string, unknown>

export type Rect = {
  top: number
  left: number
  right: number
  bottom: number
}

/**
 * A callback function that is executed when a foresight interaction
 * (e.g., hover, trajectory hit) occurs on a registered element.
 */
export type ForesightCallbackContext = {
  hitType: CallbackHitType
}

export type ForesightCallback = (
  state: ForesightElementState,
  context: ForesightCallbackContext
) => void

/**
 * Represents the HTML element that is being tracked by the ForesightManager.
 * This is typically a standard DOM `Element`.
 */
export type ForesightElement = Element

export type Point = {
  x: number
  y: number
}

export type TrajectoryPositions = {
  currentPoint: Point
  predictedPoint: Point
}

/**
 * Immutable geometry snapshot for a registered element. Replaced (never mutated)
 * whenever the element's position or size changes, which happens on every
 * scroll/resize tick for visible elements.
 */
export type ElementBounds = {
  /** The expanded rectangle, including hitSlop, used for interaction detection. */
  expandedRect: Readonly<Rect>
  /** The original bounding rectangle of the element, as returned by `getBoundingClientRect()`. */
  originalRect: DOMRectReadOnly
}

/**
 * Immutable, flat state snapshot for a registered element.
 * The reference is replaced (never mutated) on every change so it can be used
 * with `useSyncExternalStore` and Vue's `shallowRef`.
 */
export type ForesightElementState = {
  /** Unique identifier assigned during registration. */
  id: string
  /** Human-readable name for debugging. */
  name: string
  /** Arbitrary user-supplied metadata. */
  meta: ForesightMeta
  /** The normalized hit slop applied to this element. The element's rects live in
   * {@link ElementBounds} (see `getBounds`/`subscribeToBounds`), not in this snapshot. */
  hitSlop: Exclude<HitSlop, number>
  /** Time in ms after which a finished element goes back to `idle` (Infinity = never). */
  reactivateAfter: number
  /** Whether the element is tracked by the manager. Stays `true` from registration
   * until it is unregistered. Detaching it from the DOM parks it instead (see `isParked`). */
  isRegistered: boolean
  /** Whether prediction is enabled for this element (the `enabled` option). */
  isEnabled: boolean
  /** Whether the element is detached from the DOM. It stays registered and resumes
   * automatically when it reconnects. */
  isParked: boolean
  /** Whether the element is currently intersecting the viewport. */
  isIntersectingWithViewport: boolean
  /** Where the element is in its prediction lifecycle, see {@link ElementStatus}. */
  status: ElementStatus
  /** Whether a prediction hit fires the callback right now: `status` is `idle`, the
   * element is registered, enabled and not parked, and the connection is not limited
   * (see {@link ForesightManagerData.isLimitedConnection}). */
  isActive: boolean
  /** Number of times the callback has fired for this element. */
  hitCount: number
  /** Duration in ms of the most recent completed callback run. */
  durationMs: number | undefined
  /** Error message of the most recent completed callback run, `null` when it succeeded. */
  error: string | null
}

/**
 * Prediction lifecycle of a registered element.
 * - `idle`: waiting for a prediction hit
 * - `running`: the (awaited) callback is executing
 * - `succeeded` / `failed`: the callback completed. Back to `idle` after `reactivateAfter`
 *   or on `reactivate()`
 */
export type ElementStatus = "idle" | "running" | "succeeded" | "failed"

export type ForesightRegisterResult = {
  /** Unregisters the element. No-op once it is unregistered. */
  unregister: () => void
  /**
   * Replaces all options of the registration. Omitted options reset to their
   * registration defaults. No-op once the element is unregistered.
   */
  setOptions: (options: ForesightRegisterOptionsWithoutElement) => void
  /**
   * Subscribe to logical state changes for this element. Never fires for
   * geometry-only changes (scroll/resize), use `subscribeToBounds` for those.
   * Returns an unsubscribe function.
   */
  subscribe: (listener: () => void) => () => void
  /**
   * Returns the current immutable state snapshot for this element.
   * The reference only changes when logical state changes - never on scroll.
   */
  getSnapshot: () => ForesightElementState
  /**
   * Subscribe to geometry changes for this element (position/size, fired on
   * every scroll/resize tick while visible). Returns an unsubscribe function.
   */
  subscribeToBounds: (listener: () => void) => () => void
  /**
   * Returns the current immutable geometry snapshot for this element.
   */
  getBounds: () => ElementBounds
}

/**
 * Detachable registration handle created by {@link createForesightHandle}.
 * Can be constructed before a DOM element exists, attached/detached across
 * element swaps, and subscribed to for its entire lifetime.
 */
export type ForesightHandle = {
  /**
   * Attaches the handle to a DOM element (registering it with ForesightManager).
   * Passing `null` or `undefined` detaches the current element.
   * Swapping to a different element detaches the previous one first.
   * Calling with the already-attached element is a no-op.
   */
  attach: (element: ForesightElement | null | undefined) => void
  /**
   * Detaches from the current element (unregistering it from ForesightManager)
   * and resets the snapshot to unregistered. No-op when already detached.
   * When `element` is provided, only detaches if currently attached to that element.
   */
  detach: (element?: ForesightElement) => void
  /**
   * Replaces all options, or derives the next options from the current ones via
   * a functional updater. When attached, patches the active registration
   * (content-deduping `meta` and `hitSlop`, and swapping `callback` without
   * emitting a state update). When detached, stores the options for the next
   * `attach()`.
   */
  setOptions: (
    options:
      | ForesightRegisterOptionsWithoutElement
      | ((prev: ForesightRegisterOptionsWithoutElement) => ForesightRegisterOptionsWithoutElement)
  ) => void
  /**
   * Re-arms a settled (`succeeded` / `failed`) element so prediction can fire
   * again without waiting for `reactivateAfter`. No-op while detached.
   */
  reactivate: () => void
  /**
   * Subscribes to logical state changes across the handle's lifetime, including
   * `attach()` / `detach()` transitions and element swaps.
   * Returns an unsubscribe function.
   */
  subscribe: (listener: () => void) => () => void
  /**
   * Returns the current immutable state snapshot, or a stable unregistered
   * snapshot while detached. Safe to call during SSR.
   */
  getSnapshot: () => ForesightElementState
}

/**
 * Manager-internal record. Holds the public state ref plus internal-only fields.
 * Not exposed to consumers.
 */
export type ForesightElementInternal = {
  /** Current immutable public state ref. Replaced on every logical change. */
  state: ForesightElementState
  /** Current immutable geometry ref. Replaced on every position/size change. */
  bounds: ElementBounds
  /** The DOM element this record tracks. */
  element: ForesightElement
  /** User-supplied callback. */
  callback: ForesightCallback
  /** Pending reactivation timer, if any. */
  reactivateTimeoutId?: ReturnType<typeof setTimeout>
  /** Listeners notified whenever `state` is replaced. Created on first subscribe. */
  subscribers: Set<() => void> | undefined
  /** Listeners notified whenever `bounds` is replaced. Created on first subscribe. */
  boundsSubscribers: Set<() => void> | undefined
  /** The stable handle returned by every `register()` call for this entry. */
  handle: ForesightRegisterResult | undefined
}

export type callbackStatus = Extract<ElementStatus, "succeeded" | "failed">

export type ScrollDirection = "down" | "up" | "left" | "right" | "none"

export type CallbackHitType =
  | { kind: "mouse"; subType: "hover" | "trajectory" }
  | { kind: "tab"; subType: "forwards" | "reverse" }
  | { kind: "scroll"; subType: Exclude<ScrollDirection, "none"> }
  | { kind: "touch"; subType?: string }
  | { kind: "viewport"; subType?: string }

/**
 * Snapshot of the current ForesightManager state
 */
export type ForesightManagerData = {
  registeredElements: ReadonlyMap<ForesightElement, ForesightElementState>
  globalSettings: Readonly<ForesightManagerSettings>
  currentDeviceStrategy: CurrentDeviceStrategy
  /** Whether the connection is below `minimumConnectionType` or data saver is on.
   * While `true` no element is active, so no callback fires. */
  isLimitedConnection: boolean
}

export type TouchDeviceStrategy = "none" | "viewport" | "onTouchStart"
export type MinimumConnectionType = "slow-2g" | "2g" | "3g" | "4g"

type BaseForesightManagerSettings = {
  /**
   * How far ahead (in milliseconds) to predict the mouse trajectory.
   * A larger value means the prediction extends further into the future. (meaning it will trigger callbacks sooner)
   *
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   *
   * **This value is clamped between 10 and 200.**
   * @default 120
   */
  trajectoryPredictionTime: number

  /**
   * Whether to enable mouse trajectory prediction.
   * If false, only direct hover/interaction is considered.
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   * @default true
   */
  enableMousePrediction: boolean

  /**
   * Toggles whether keyboard prediction is on
   *
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   * @default true
   */
  enableTabPrediction: boolean

  /**
   * Sets the pixel distance to check from the mouse position in the scroll direction.
   *
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   *
   * **This value is clamped between 30 and 300.**
   * @default 150
   */
  scrollMargin: number

  /**
   * Toggles whether scroll prediction is on
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   * @default true
   */
  enableScrollPrediction: boolean

  /**
   * Tab stops away from an element to trigger callback. Only works when @argument enableTabPrediction is true
   *
   * **This value is clamped between 0 and 20.**
   * @default 2
   */
  tabOffset: number

  /**
   * The prefetch strategy used for touch devices.
   * - `viewport`: Prefetching is done based on the viewport, meaning elements in the viewport are preloaded.
   * - `onTouchStart`: Prefetching is done when the user touches the element
   * @default onTouchStart
   */
  touchDeviceStrategy: TouchDeviceStrategy

  /**
   * Network effective connection types that should be considered as limited connections.
   * When the user's network matches any of these types, ForesightJS will disable prefetching
   * to avoid consuming data on slow or expensive connections.
   *
   * @link https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/effectiveType
   * @default 3g
   */
  minimumConnectionType: MinimumConnectionType

  /**
   * When `true` the manager mirrors every registered element's prediction state
   * onto `data-*` attributes via direct DOM mutation, so plain CSS can style
   * predictions without any framework re-render. Toggling this applies or
   * removes the attributes on all currently-registered elements.
   *  - `data-status` — the element's `status`: `"idle"`, `"running"`, `"succeeded"` or `"failed"`
   *  - `data-active` — present while `isActive` is `true`
   *
   * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
   * @default true
   */
  setDataAttributes: boolean
}

export type CurrentDeviceStrategy = "mouse" | "touch" | "pen"

/**
 * Configuration options for the ForesightManager
 * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
 */
export type ForesightManagerSettings = BaseForesightManagerSettings & {
  defaultHitSlop: Exclude<HitSlop, number>
}

/**
 * Update options for the ForesightManager
 * @link https://foresightjs.com/docs/getting_started/config#available-global-settings
 */
export type UpdateForsightManagerSettings = BaseForesightManagerSettings & {
  defaultHitSlop: HitSlop
}

/**
 * Type used to register elements to the foresight manager
 */
export type ForesightRegisterOptions = ForesightRegisterOptionsWithoutElement & {
  element: ForesightElement
}

export type ForesightRegisterNodeListOptions = ForesightRegisterOptionsWithoutElement & {
  element: NodeListOf<ForesightElement>
}

/**
 * Use full for if you want to create a custom button component in a modern framework (for example React).
 * And you want to have the ForesightRegisterOptions used in ForesightManager.instance.register({})
 * without the element as the element will be the ref of the component.
 *
 * @link https://foresightjs.com/docs/getting_started/typescript#foresightregisteroptionswithoutelement
 */
export type ForesightRegisterOptionsWithoutElement = {
  callback: ForesightCallback
  hitSlop?: HitSlop
  name?: string
  /**
   * If set by user, stores additional information about the registered element
   */
  meta?: ForesightMeta
  /**
   * Time in milliseconds after which the callback can be fired again and we reactivate the element.
   * Set to Infinity to prevent callback from firing again after first execution.
   * @default Infinity
   */
  reactivateAfter?: number
  /**
   * When `false` the element stays registered but inactive: excluded from
   * prediction and never fires its callback.
   * @default true
   */
  enabled?: boolean
}

/**
 * Fully invisible "slop" around the element.
 * Basically increases the hover hitbox
 */
export type HitSlop = Rect | number

/**
 * Get all keys in UpdateForsightManagerSettings that are numeric
 */
export type NumericSettingKeys = {
  [K in keyof UpdateForsightManagerSettings]: UpdateForsightManagerSettings[K] extends number
    ? K
    : never
}[keyof UpdateForsightManagerSettings]

// This map connects the string name of an event to its data type
export interface ForesightEventMap {
  elementRegistered: ElementRegisteredEvent
  elementUnregistered: ElementUnregisteredEvent
  callbackInvoked: CallbackInvokedEvent
  callbackCompleted: CallbackCompletedEvent
  mouseTrajectoryUpdate: MouseTrajectoryUpdateEvent
  scrollTrajectoryUpdate: ScrollTrajectoryUpdateEvent
  managerSettingsChanged: ManagerSettingsChangedEvent
  deviceStrategyChanged: DeviceStrategyChangedEvent
}

export type ForesightEvent = keyof ForesightEventMap

export interface DeviceStrategyChangedEvent extends ForesightBaseEvent {
  type: "deviceStrategyChanged"
  newStrategy: CurrentDeviceStrategy
  oldStrategy: CurrentDeviceStrategy
}

export interface ElementRegisteredEvent extends ForesightBaseEvent {
  type: "elementRegistered"
  element: ForesightElement
  state: ForesightElementState
}

export interface ElementUnregisteredEvent extends ForesightBaseEvent {
  type: "elementUnregistered"
  element: ForesightElement
  state: ForesightElementState
  unregisterReason: ElementUnregisteredReason
  wasLastRegisteredElement: boolean
}

/**
 * The reason an element was unregistered from ForesightManager's tracking.
 * - `apiCall`: `unregister()` was called (the default)
 * - `devtools`: the trash icon in the devtools element tab was clicked
 * - any other string passed to `unregister()`
 */
export type ElementUnregisteredReason = "apiCall" | "devtools" | (string & {})

export interface CallbackInvokedEvent extends ForesightBaseEvent {
  type: "callbackInvoked"
  element: ForesightElement
  state: ForesightElementState
  hitType: CallbackHitType
}

interface CallbackCompletedEventBase extends ForesightBaseEvent {
  type: "callbackCompleted"
  element: ForesightElement
  state: ForesightElementState
  hitType: CallbackHitType
  elapsed: number
  wasLastActiveElement: boolean
}

export type CallbackCompletedEvent = CallbackCompletedEventBase & {
  status: callbackStatus
  errorMessage: string | null
}

export interface MouseTrajectoryUpdateEvent extends Omit<ForesightBaseEvent, "timestamp"> {
  type: "mouseTrajectoryUpdate"
  trajectoryPositions: TrajectoryPositions
  predictionEnabled: boolean
}

export interface ScrollTrajectoryUpdateEvent extends Omit<ForesightBaseEvent, "timestamp"> {
  type: "scrollTrajectoryUpdate"
  currentPoint: Point
  predictedPoint: Point
  scrollDirection: ScrollDirection
}

export interface ManagerSettingsChangedEvent extends ForesightBaseEvent {
  type: "managerSettingsChanged"
  managerData: ForesightManagerData
  updatedSettings: UpdatedManagerSetting[]
}

export type UpdatedManagerSetting = {
  [K in keyof ForesightManagerSettings]: {
    setting: K
    newValue: ForesightManagerSettings[K]
    oldValue: ForesightManagerSettings[K]
  }
}[keyof ForesightManagerSettings]

// Event listener type
export type ForesightEventListener<K extends ForesightEvent = ForesightEvent> = (
  event: ForesightEventMap[K]
) => void

// Define the event data structures
interface ForesightBaseEvent {
  type: ForesightEvent
  timestamp: number
}
