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
   * {@link ElementBounds} (see `ForesightManager.getElementBounds`/`subscribeToElementBounds`), not in this snapshot. */
  hitSlop: Exclude<HitSlop, number>
  /** Time in ms after which a finished element goes back to `idle` (Infinity = never). */
  reactivateAfter: number
  /** Where the element is in its registration lifecycle, see {@link ElementLifecycle}. */
  lifecycle: ElementLifecycle
  /** Whether the element is tracked by the manager: `lifecycle` is not `unregistered`. */
  isRegistered: boolean
  /** Whether prediction is enabled for this element (the `enabled` option). */
  isEnabled: boolean
  /** Whether the element is currently intersecting the viewport. */
  isIntersectingWithViewport: boolean
  /** Where the element is in its prediction lifecycle, see {@link ElementStatus}. */
  status: ElementStatus
  /** Whether a prediction hit fires the callback right now: `status` is `idle`, the
   * element is `attached` and enabled, and the connection is not limited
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
 * Registration lifecycle of an element.
 * - `unregistered`: not tracked by the manager
 * - `attached`: registered and in the DOM
 * - `parked`: registered but detached from the DOM. Resumes automatically when it reconnects
 */
export type ElementLifecycle = "unregistered" | "attached" | "parked"

/**
 * Prediction lifecycle of a registered element.
 * - `idle`: waiting for a prediction hit
 * - `running`: the (awaited) callback is executing
 * - `succeeded` / `failed`: the callback completed. Back to `idle` after `reactivateAfter`
 *   or on `reactivate()`
 */
export type ElementStatus = "idle" | "running" | "succeeded" | "failed"

/**
 * Registration returned by {@link ForesightManager.register}. Provides control
 * methods and a subscribable state snapshot for the registered element.
 */
export type ForesightRegistration = {
  /**
   * Unregisters the current element from ForesightManager and resets the
   * snapshot to unregistered. No-op when already unregistered.
   */
  unregister: () => void
  /**
   * Replaces all options, or derives the next options from the current ones via
   * a functional updater. When registered, patches the active registration
   * (content-deduping `meta` and `hitSlop`, and swapping `callback` without
   * emitting a state update). When unregistered, stores the options for the
   * next `register()`.
   */
  setOptions: (options: ForesightOptions | ((prev: ForesightOptions) => ForesightOptions)) => void
  /**
   * Re-arms a settled (`succeeded` / `failed`) element so prediction can fire
   * again without waiting for `reactivateAfter`. No-op while unregistered.
   */
  reactivate: () => void
  /**
   * Subscribes to logical state changes across the registration's lifetime.
   * Never fires for geometry-only changes (scroll/resize), use
   * `ForesightManager.subscribeToElementBounds` for those.
   * Returns an unsubscribe function.
   */
  subscribe: (listener: () => void) => () => void
  /**
   * Returns the current immutable state snapshot, or a stable unregistered
   * snapshot while unregistered. Safe to call during SSR.
   */
  getSnapshot: () => ForesightElementState
}

/**
 * Registration created by {@link createForesightRegistration} before a DOM
 * element mounts. Adds `register(element)` to bind or swap elements.
 */
export type BindableForesightRegistration = ForesightRegistration & {
  /**
   * Registers this instance on a DOM element with ForesightManager.
   * Passing `null` or `undefined` unregisters the current element.
   * Swapping to a different element unregisters the previous one first.
   * Calling with the already-registered element is a no-op.
   */
  register: (element: ForesightElement | null | undefined) => void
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
  /** Registration that currently owns this entry. */
  owner: ElementOwner | undefined
}

/**
 * @internal Hooks a registration hands to the manager when binding an element.
 * `onRelease` fires once when ownership ends: displaced by another registration
 * or unregistered by anyone.
 */
export type ElementOwner = {
  onChange: () => void
  onRelease: () => void
}

export type CallbackStatus = Extract<ElementStatus, "succeeded" | "failed">

export type ScrollDirection = "down" | "up" | "left" | "right" | "none"

export type CallbackHitType =
  | { kind: "mouse"; subType: "hover" | "trajectory" }
  | { kind: "tab"; subType: "forwards" | "reverse" }
  | { kind: "scroll"; subType: Exclude<ScrollDirection, "none"> }
  | { kind: "touch" }
  | { kind: "viewport" }

/**
 * Snapshot of the current ForesightManager state
 */
export type ForesightManagerData = {
  settings: Readonly<ForesightManagerSettings>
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
   *  - `data-foresight-status` — the element's `status`: `"idle"`, `"running"`, `"succeeded"` or `"failed"`
   *  - `data-foresight-active` — present while `isActive` is `true`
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
export type ForesightManagerSettingsInput = BaseForesightManagerSettings & {
  defaultHitSlop: HitSlop
}

/**
 * Type used to register elements to the foresight manager
 */
export type ForesightRegisterOptions = ForesightOptions & {
  element: ForesightElement
}

export type ForesightRegisterNodeListOptions = ForesightOptions & {
  element: NodeListOf<ForesightElement>
}

/**
 * Registration options without the DOM `element`. Used by {@link createForesightRegistration},
 * `setOptions()`, and all framework bindings (`useForesight`, `<Foresight>`, `foresight`,
 * `[fsForesight]`).
 *
 * @link https://foresightjs.com/docs/getting_started/typescript#foresightoptions
 */
export type ForesightOptions = {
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
 * Get all keys in ForesightManagerSettingsInput that are numeric
 */
export type NumericSettingKeys = {
  [K in keyof ForesightManagerSettingsInput]: ForesightManagerSettingsInput[K] extends number
    ? K
    : never
}[keyof ForesightManagerSettingsInput]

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
  connectionChanged: ConnectionChangedEvent
}

export type ForesightEvent = keyof ForesightEventMap

export interface DeviceStrategyChangedEvent extends ForesightBaseEvent {
  type: "deviceStrategyChanged"
  newStrategy: CurrentDeviceStrategy
  oldStrategy: CurrentDeviceStrategy
}

export interface ConnectionChangedEvent extends ForesightBaseEvent {
  type: "connectionChanged"
  isLimitedConnection: boolean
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

export interface CallbackCompletedEvent extends ForesightBaseEvent {
  type: "callbackCompleted"
  element: ForesightElement
  state: ForesightElementState
  hitType: CallbackHitType
  durationMs: number
  status: CallbackStatus
  error: string | null
  wasLastActiveElement: boolean
}

export interface MouseTrajectoryUpdateEvent extends Omit<ForesightBaseEvent, "timestamp"> {
  type: "mouseTrajectoryUpdate"
  currentPoint: Point
  predictedPoint: Point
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
