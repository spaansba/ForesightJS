import { DerivedMapView } from "../helpers/DerivedMapView"
import { areRectsEqual, getExpandedRect } from "../helpers/rectAndHitSlop"
import { isDeepEqual } from "../helpers/isDeepEqual"
import {
  hasConnectionLimitations,
  onConnectionChange,
  userUsesTouchDevice,
} from "../helpers/shouldRegister"
import {
  UNREGISTERED_SNAPSHOT,
  createElementInternal,
  resolveElementOptions,
} from "../helpers/createInitialState"
import { applyDataAttributes, removeDataAttributes } from "../helpers/dataAttributes"
import { initialViewportState } from "../helpers/initialViewportState"
import {
  deriveState,
  isScannable,
  isSettled,
  lifecycleOf,
  reactivateDelay,
  type ElementPatch,
} from "../helpers/elementState"
import { ForesightEventEmitter } from "../core/ForesightEventEmitter"
import { createForesightRegistration } from "../core/createForesightRegistration"
import { applySettingsChanges, createSettings } from "./SettingsManager"
import type {
  CallbackHitType,
  CallbackStatus,
  CurrentDeviceStrategy,
  ElementBounds,
  ElementUnregisteredReason,
  ForesightElement,
  ForesightElementInternal,
  ElementOwner,
  ForesightElementState,
  ForesightEvent,
  ForesightEventListener,
  ForesightRegistration,
  ForesightManagerData,
  ForesightManagerSettings,
  ForesightRegisterNodeListOptions,
  ForesightRegisterOptions,
  ForesightOptions,
  ForesightManagerSettingsInput,
} from "../types/types"
import type { Predictor, PredictorContext } from "../predictors/types"
import type { startDesktopPredictor } from "../predictors/DesktopPredictor"
import { startViewportPredictor } from "../predictors/ViewportPredictor"
import { startTouchStartPredictor } from "../predictors/TouchStartPredictor"

const DESKTOP_PREDICTOR_RETRY_MS = 5000

const startTouchPredictor = (ctx: PredictorContext): Predictor | null => {
  switch (ctx.settings.touchDeviceStrategy) {
    case "viewport":
      return startViewportPredictor(ctx)
    case "onTouchStart":
      return startTouchStartPredictor(ctx)
    case "none":
      return null
  }
}

/** @internal Manager-side binding owned by a {@link ForesightRegistration}. */
export type ElementBinding = {
  unregister: () => void
  setOptions: (options: ForesightOptions) => void
  getSnapshot: () => ForesightElementState
}

/**
 * Manages the prediction of user intent based on mouse trajectory and element interactions.
 *
 * ForesightManager is a singleton class responsible for:
 * - Registering HTML elements to monitor.
 * - Tracking mouse movements and predicting future cursor positions.
 * - Detecting when a predicted trajectory intersects with a registered element's bounds.
 * - Invoking callbacks associated with elements upon predicted or actual interaction.
 * - Deactivating elements after their callback completes, with optional reactivation via `reactivateAfter`.
 * - Handling manager settings for prediction behavior (e.g., prediction time, tab offset).
 * - Delegating element observation to the predictor for the current device strategy.
 * - Automatically parking elements removed from the DOM using {@link MutationObserver} and resuming them when reattached.
 * - Detecting broader layout shifts via {@link MutationObserver} to update element positions.
 *
 * Configure it with {@link ForesightManager.initialize} and access it via the static
 * getter {@link ForesightManager.instance}.
 */
export class ForesightManager {
  private static manager: ForesightManager | undefined

  /** Internal entries containing full element data, callbacks, and subscribers. */
  private elementEntries: Map<ForesightElement, ForesightElementInternal> = new Map()
  /** Registrations created imperatively via {@link register}, reused on re-register. */
  private imperativeRegistrations: WeakMap<ForesightElement, ForesightRegistration> = new WeakMap()
  /**
   * Precomputed subset of {@link elementEntries} that the mouse trajectory scan
   * iterates every pointer move (see {@link isScannable}). Kept in sync by
   * {@link applyStateEffects}, so the hot loop skips the full registry.
   */
  private scannableElements: Set<ForesightElementInternal> = new Set()
  /** Registered this task and not yet measured, see {@link measureNewElements}. */
  private unmeasuredElements: Set<ForesightElementInternal> = new Set()
  /** Public read-only view exposing only external state, derived from {@link elementEntries}. */
  public readonly registeredElements: ReadonlyMap<ForesightElement, ForesightElementState> =
    new DerivedMapView(this.elementEntries, (entry: ForesightElementInternal) => entry.state)

  private idCounter: number = 0
  private activeCount = 0
  private isLimitedConnection = false

  private prediction: {
    predictor: Predictor | null
    rafId: number | null
    pending: PointerEvent | null
  } | null = null
  private predictorContext: PredictorContext
  /** Loaded on demand so touch devices never download the desktop prediction code. */
  private desktopPredictor:
    | { status: "idle" }
    | { status: "loading" }
    | { status: "ready"; start: typeof startDesktopPredictor } = { status: "idle" }

  private domObserver: MutationObserver | null = null
  private currentDeviceStrategy: CurrentDeviceStrategy = userUsesTouchDevice() ? "touch" : "mouse"

  private eventEmitter = new ForesightEventEmitter()
  private _settings: ForesightManagerSettings
  /** Cached {@link getSnapshot} result, cleared whenever a field in it changes. */
  private snapshot: Readonly<ForesightManagerData> | null = null

  private constructor() {
    this._settings = createSettings()
    this.isLimitedConnection = hasConnectionLimitations(this._settings.minimumConnectionType)
    onConnectionChange(() => this.refreshConnection())

    this.predictorContext = {
      elements: this.elementEntries,
      scannableElements: this.scannableElements,
      callCallback: this.callCallback.bind(this),
      emit: this.eventEmitter.emit.bind(this.eventEmitter),
      updateElementState: this.updateElementState.bind(this),
      updateElementBounds: this.updateElementBounds.bind(this),
      settings: this._settings,
    }

    // Start the download before the first element registers.
    if (
      typeof document !== "undefined" &&
      this.currentDeviceStrategy !== "touch" &&
      !this.isLimitedConnection
    ) {
      this.loadDesktopPredictor()
    }
  }

  public static get isInitiated(): boolean {
    return ForesightManager.manager !== undefined
  }

  public static get instance(): ForesightManager {
    ForesightManager.manager ??= new ForesightManager()
    return ForesightManager.manager
  }

  public static initialize(settings?: Partial<ForesightManagerSettingsInput>): ForesightManager {
    const manager = ForesightManager.instance
    if (settings) {
      manager.setSettings(settings)
    }

    return manager
  }

  private generateId(): string {
    return `foresight-${++this.idCounter}`
  }

  /**
   * Listen to a manager event.
   *
   * @returns A function that removes the listener.
   */
  public on<K extends ForesightEvent>(
    eventType: K,
    listener: ForesightEventListener<K>,
    options?: { signal?: AbortSignal }
  ): () => void {
    return this.eventEmitter.on(eventType, listener, options)
  }

  /**
   * Subscribe to logical state changes for a specific element.
   * The listener is called (with no arguments) whenever the element's
   * immutable state snapshot is replaced. Never fires for geometry-only
   * changes (scroll/resize) - see {@link subscribeToElementBounds}.
   * Use {@link registeredElements} to read the latest state inside the listener.
   *
   * @returns An unsubscribe function, or `undefined` if the element is not registered.
   */
  public subscribeToElement(
    element: ForesightElement,
    listener: () => void
  ): (() => void) | undefined {
    const entry = this.elementEntries.get(element)
    return entry && this.makeSubscribe(entry, "subscribers")(listener)
  }

  /**
   * Subscribe to geometry changes for a specific element (position/size, fired
   * on every scroll/resize tick while visible). Use {@link getElementBounds}
   * to read the latest geometry inside the listener.
   *
   * @returns An unsubscribe function, or `undefined` if the element is not registered.
   */
  public subscribeToElementBounds(
    element: ForesightElement,
    listener: () => void
  ): (() => void) | undefined {
    const entry = this.elementEntries.get(element)
    return entry && this.makeSubscribe(entry, "boundsSubscribers")(listener)
  }

  /**
   * Returns the current immutable geometry snapshot for a registered element,
   * or `undefined` if the element is not registered.
   */
  public getElementBounds(element: ForesightElement): ElementBounds | undefined {
    return this.elementEntries.get(element)?.bounds
  }

  /** Returns the same object until settings, device strategy or connection state change. */
  public getSnapshot(): Readonly<ForesightManagerData> {
    this.snapshot ??= {
      settings: this._settings,
      currentDeviceStrategy: this.currentDeviceStrategy,
      isLimitedConnection: this.isLimitedConnection,
    }

    return this.snapshot
  }

  public register(options: ForesightRegisterNodeListOptions): ForesightRegistration[]
  public register(options: ForesightRegisterOptions): ForesightRegistration
  public register(
    options: ForesightRegisterOptions | ForesightRegisterNodeListOptions
  ): ForesightRegistration | ForesightRegistration[] {
    const { element: elements, ...rest } = options

    if (elements instanceof NodeList) {
      return Array.from(elements, element => this.registerElement({ ...rest, element }))
    }

    return this.registerElement({ ...rest, element: elements })
  }

  private registerElement(options: ForesightRegisterOptions): ForesightRegistration {
    const { element, ...rest } = options
    const existing = this.imperativeRegistrations.get(element)

    if (existing && existing.getSnapshot().isRegistered) {
      existing.setOptions(rest)

      return existing
    }

    const { register, ...registration } = createForesightRegistration(rest)
    register(element)
    this.imperativeRegistrations.set(element, registration)

    return registration
  }

  /** @internal Called by {@link createForesightRegistration} to bind an element. */
  public bindElement(options: ForesightRegisterOptions, owner: ElementOwner): ElementBinding {
    const previousEntry = this.elementEntries.get(options.element)

    if (previousEntry) {
      this.releaseOwner(previousEntry)
      this.setElementOptions(previousEntry, options)

      return this.attachOwner(previousEntry, owner)
    }

    const entry = createElementInternal(
      options,
      this.generateId(),
      this._settings.defaultHitSlop,
      this.isLimitedConnection
    )

    this.elementEntries.set(options.element, entry)
    if (this.elementEntries.size === 1) {
      this.startDomObserver()
    }

    if (this.unmeasuredElements.size === 0) {
      queueMicrotask(this.measureNewElements)
    }

    this.unmeasuredElements.add(entry)
    this.applyStateEffects(entry, UNREGISTERED_SNAPSHOT, entry.state)

    this.eventEmitter.emit({
      type: "elementRegistered",
      timestamp: Date.now(),
      element: options.element,
      state: entry.state,
    })

    return this.attachOwner(entry, owner)
  }

  /**
   * Measures every element registered in the current task at once. Measuring
   * inside register() forces a layout per element when a framework inserts and
   * registers elements in turn (Vue function refs), which is quadratic. All
   * reads happen before any write so the batch costs a single layout.
   */
  private measureNewElements = (): void => {
    const measured = Array.from(this.unmeasuredElements, entry => ({
      entry,
      rect: entry.element.getBoundingClientRect(),
    }))
    this.unmeasuredElements.clear()

    for (const { entry, rect } of measured) {
      if (this.elementEntries.get(entry.element) !== entry) {
        continue
      }

      this.updateElementBounds(entry, {
        originalRect: rect,
        expandedRect: getExpandedRect(rect, entry.state.hitSlop),
      })
      this.updateElementState(entry, {
        isIntersectingWithViewport: initialViewportState(rect),
        lifecycle: lifecycleOf(entry.element),
      })
    }
  }

  private attachOwner(entry: ForesightElementInternal, owner: ElementOwner): ElementBinding {
    entry.owner = owner
    entry.subscribers ??= new Set()
    entry.subscribers.add(owner.onChange)

    return {
      unregister: () => {
        if (entry.owner === owner) {
          this.unregisterElement(entry.element)
        }
      },
      setOptions: options => {
        if (entry.owner === owner) {
          this.setElementOptions(entry, options)
        }
      },
      getSnapshot: () => (entry.owner === owner ? entry.state : UNREGISTERED_SNAPSHOT),
    }
  }

  private releaseOwner(entry: ForesightElementInternal): void {
    const { owner } = entry
    if (!owner) {
      return
    }

    entry.owner = undefined
    entry.subscribers?.delete(owner.onChange)
    owner.onRelease()
  }

  /**
   * @internal Enables or disables prediction for a registered element without
   * replacing its other options (used by DevTools; framework adapters overwrite
   * this on their next `setOptions` sync). No-op if the element is not registered.
   */
  public setElementEnabled(element: ForesightElement, enabled: boolean): void {
    const entry = this.elementEntries.get(element)
    if (!entry) {
      return
    }

    this.updateElementState(entry, { isEnabled: enabled })
  }

  private setElementOptions(entry: ForesightElementInternal, options: ForesightOptions): void {
    const resolved = resolveElementOptions(
      { ...options, element: entry.element },
      this._settings.defaultHitSlop
    )

    entry.callback = resolved.callback
    entry.hasOwnHitSlop = options.hitSlop !== undefined

    const current = entry.state

    // Keep the current hitSlop reference when it is content-equal so
    // updateElementState sees no change; otherwise remeasure and re-expand.
    // Bounds are updated BEFORE state so state subscribers read fresh geometry.
    let hitSlop = current.hitSlop
    if (!areRectsEqual(resolved.hitSlop, hitSlop)) {
      hitSlop = resolved.hitSlop
      const originalRect = entry.element.getBoundingClientRect()
      this.updateElementBounds(entry, {
        originalRect,
        expandedRect: getExpandedRect(originalRect, hitSlop),
      })
    }

    const meta = !isDeepEqual(resolved.meta, current.meta) ? resolved.meta : current.meta

    this.updateElementState(entry, {
      name: resolved.name,
      meta,
      reactivateAfter: resolved.reactivateAfter,
      hitSlop,
      isEnabled: resolved.enabled,
    })
  }

  /**
   * Create a subscribe function for a listener set (state or bounds subscribers).
   * Returns an unsubscribe callback when called.
   */
  private makeSubscribe(entry: ForesightElementInternal, key: "subscribers" | "boundsSubscribers") {
    return (listener: () => void): (() => void) => {
      const subscribers = (entry[key] ??= new Set())
      subscribers.add(listener)

      return () => {
        entry[key]?.delete(listener)
      }
    }
  }

  private notifySubscribers(
    subscribers: Set<() => void> | undefined,
    label: string,
    name: string
  ): void {
    if (!subscribers) {
      return
    }

    for (const listener of subscribers) {
      try {
        listener()
      } catch (error) {
        console.error(`Error in ${label} for ${name}:`, error)
      }
    }
  }

  /**
   * The single write path for element state. Merges the patch into the stored
   * inputs, derives `isActive` and applies every side effect. An empty patch
   * re-derives `isActive` after a manager-level change (connection).
   * No-op when nothing changed - preserves the stable-reference contract relied
   * on by useSyncExternalStore and shallowRef.
   */
  private updateElementState(
    entry: ForesightElementInternal,
    patch: ElementPatch
  ): ForesightElementState {
    const current = entry.state
    const next = deriveState({ ...current, ...patch }, this.isLimitedConnection)
    let key: keyof ElementPatch
    let changed = next.isActive !== current.isActive
    for (key in patch) {
      if (changed) {
        break
      }

      changed = patch[key] !== current[key]
    }
    if (!changed) {
      return current
    }

    entry.state = next
    this.applyStateEffects(entry, current, next)
    this.notifySubscribers(entry.subscribers, "element subscriber", next.name)

    return next
  }

  private applyStateEffects(
    entry: ForesightElementInternal,
    prev: ForesightElementState,
    next: ForesightElementState
  ): void {
    if (isScannable(next)) {
      this.scannableElements.add(entry)
    } else {
      this.scannableElements.delete(entry)
    }

    if (this._settings.setDataAttributes) {
      if (next.isRegistered) {
        applyDataAttributes(entry.element, next)
      } else {
        removeDataAttributes(entry.element)
      }
    }

    const delay = reactivateDelay(next)
    if (delay !== reactivateDelay(prev)) {
      clearTimeout(entry.reactivateTimeoutId)
      entry.reactivateTimeoutId =
        delay === undefined
          ? undefined
          : setTimeout(() => this.updateElementState(entry, { status: "idle" }), delay)
    }

    if (prev.isActive === next.isActive) {
      return
    }

    if (next.isActive) {
      this.activeCount++
      if (this.prediction) {
        this.prediction.predictor?.observe(entry.element)
      } else {
        this.startPrediction()
      }
    } else {
      this.activeCount--
      this.prediction?.predictor?.unobserve(entry.element)
      if (this.activeCount === 0) {
        this.stopPrediction()
      }
    }
  }

  /**
   * Replace the immutable geometry ref for an element and notify bounds
   * subscribers. No-op when both rects are content-equal. Preserves the
   * stable-reference contract, mirroring {@link updateElementState}.
   *
   * When a single trigger changes both geometry and logical state (position
   * change, hitSlop update), bounds must be updated BEFORE the state patch so
   * state subscribers always read fresh geometry.
   */
  private updateElementBounds(entry: ForesightElementInternal, next: ElementBounds): ElementBounds {
    const current = entry.bounds
    if (
      areRectsEqual(next.originalRect, current.originalRect) &&
      areRectsEqual(next.expandedRect, current.expandedRect)
    ) {
      return current
    }

    entry.bounds = next
    this.notifySubscribers(entry.boundsSubscribers, "element bounds subscriber", entry.state.name)

    return next
  }

  public unregister(
    element: ForesightElement | NodeListOf<ForesightElement>,
    unregisterReason?: ElementUnregisteredReason
  ): void {
    if (element instanceof NodeList) {
      element.forEach(el => this.unregisterElement(el, unregisterReason))
    } else {
      this.unregisterElement(element, unregisterReason)
    }
  }

  private unregisterElement(
    element: ForesightElement,
    unregisterReason?: ElementUnregisteredReason
  ): void {
    const entry = this.elementEntries.get(element)
    if (!entry) {
      return
    }

    this.elementEntries.delete(element)
    this.imperativeRegistrations.delete(element)
    if (this.elementEntries.size === 0) {
      this.stopDomObserver()
    }

    this.releaseOwner(entry)

    const finalState = this.updateElementState(entry, {
      lifecycle: "unregistered",
      status: "idle",
    })

    entry.subscribers?.clear()
    entry.boundsSubscribers?.clear()

    this.eventEmitter.emit({
      type: "elementUnregistered",
      element: element,
      state: finalState,
      timestamp: Date.now(),
      unregisterReason: unregisterReason ?? "apiCall",
      wasLastRegisteredElement: this.elementEntries.size === 0,
    })
  }

  public reactivate(element: ForesightElement | NodeListOf<ForesightElement>): void {
    if (element instanceof NodeList) {
      element.forEach(el => this.reactivateElement(el))
    } else {
      this.reactivateElement(element)
    }
  }

  private reactivateElement(element: ForesightElement): void {
    const entry = this.elementEntries.get(element)
    if (entry && isSettled(entry.state.status)) {
      this.updateElementState(entry, { status: "idle" })
    }
  }

  private callCallback(entry: ForesightElementInternal, callbackHitType: CallbackHitType): void {
    if (!entry.state.isActive) {
      return
    }

    this.updateElementState(entry, { status: "running", hitCount: entry.state.hitCount + 1 })
    void this.executeCallbackAsync(entry, callbackHitType)
  }

  private async executeCallbackAsync(
    entry: ForesightElementInternal,
    callbackHitType: CallbackHitType
  ): Promise<void> {
    if (this.eventEmitter.hasListeners("callbackInvoked")) {
      this.eventEmitter.emit({
        type: "callbackInvoked",
        timestamp: Date.now(),
        element: entry.element,
        state: entry.state,
        hitType: callbackHitType,
      })
    }

    const start = performance.now()
    let error: string | null = null

    try {
      await Promise.resolve(entry.callback(entry.state, { hitType: callbackHitType }))
    } catch (thrown) {
      error = thrown instanceof Error ? thrown.message : String(thrown)
      console.error(`Error in callback for element ${entry.state.name}:`, thrown)
    }

    const durationMs = performance.now() - start
    const status: CallbackStatus = error === null ? "succeeded" : "failed"

    if (entry.state.status === "running") {
      this.updateElementState(entry, {
        status,
        durationMs,
        error,
      })
    }

    if (this.eventEmitter.hasListeners("callbackCompleted")) {
      this.eventEmitter.emit({
        type: "callbackCompleted",
        timestamp: Date.now(),
        element: entry.element,
        state: entry.state,
        hitType: callbackHitType,
        durationMs,
        status,
        error,
        wasLastActiveElement: this.activeCount === 0,
      })
    }
  }

  /** Returns `null` while the desktop predictor is loading; it starts itself once loaded. */
  private startPredictor(): Predictor | null {
    if (this.currentDeviceStrategy === "touch") {
      return startTouchPredictor(this.predictorContext)
    }

    if (this.desktopPredictor.status === "ready") {
      return this.desktopPredictor.start(this.predictorContext)
    }

    this.loadDesktopPredictor()

    return null
  }

  private loadDesktopPredictor(): void {
    if (this.desktopPredictor.status !== "idle") {
      return
    }

    this.desktopPredictor = { status: "loading" }

    void import("../predictors/DesktopPredictor").then(
      ({ startDesktopPredictor }) => {
        this.desktopPredictor = { status: "ready", start: startDesktopPredictor }

        // Prediction may have stopped or switched to touch while loading.
        const prediction = this.prediction
        if (!prediction || this.currentDeviceStrategy === "touch") {
          return
        }

        this.restartPredictor(prediction)
        // Replay the last pointer position, the pointer may already be at rest.
        if (prediction.pending) {
          this.schedulePointerMove(prediction)
        }
      },
      () => {
        // The next pointermove after this delay tries again.
        setTimeout(() => {
          this.desktopPredictor = { status: "idle" }
        }, DESKTOP_PREDICTOR_RETRY_MS)
      }
    )
  }

  private restartPredictor(prediction: NonNullable<typeof this.prediction>): void {
    prediction.predictor?.stop()
    const predictor = this.startPredictor()
    prediction.predictor = predictor
    if (!predictor) {
      return
    }

    for (const [element, entry] of this.elementEntries) {
      if (entry.state.isActive) {
        predictor.observe(element)
      }
    }
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const prediction = this.prediction
    if (!prediction) {
      return
    }
    prediction.pending = e

    if (e.pointerType && e.pointerType !== this.currentDeviceStrategy) {
      const prevStrategy = this.currentDeviceStrategy
      const nextStrategy = e.pointerType as CurrentDeviceStrategy
      this.currentDeviceStrategy = nextStrategy
      this.snapshot = null
      if ((prevStrategy === "touch") !== (nextStrategy === "touch")) {
        this.restartPredictor(prediction)
      }
      this.eventEmitter.emit({
        type: "deviceStrategyChanged",
        timestamp: Date.now(),
        newStrategy: nextStrategy,
        oldStrategy: prevStrategy,
      })
    }

    if (!prediction.predictor && this.currentDeviceStrategy !== "touch") {
      this.loadDesktopPredictor()
    }

    this.schedulePointerMove(prediction)
  }

  private schedulePointerMove(prediction: NonNullable<typeof this.prediction>): void {
    if (prediction.rafId !== null || !prediction.predictor?.onPointerMove) {
      return
    }

    prediction.rafId = requestAnimationFrame(() => {
      const { pending } = prediction
      prediction.rafId = null
      prediction.pending = null
      if (pending) {
        prediction.predictor?.onPointerMove?.(pending)
      }
    })
  }

  private startPrediction(): void {
    if (this.prediction || typeof document === "undefined") {
      return
    }

    this.prediction = { predictor: null, rafId: null, pending: null }
    this.restartPredictor(this.prediction)
    document.addEventListener("pointermove", this.handlePointerMove, { passive: true })
  }

  private stopPrediction(): void {
    const prediction = this.prediction
    if (!prediction) {
      return
    }

    this.prediction = null
    document.removeEventListener("pointermove", this.handlePointerMove)
    prediction.predictor?.stop()
    if (prediction.rafId !== null) {
      cancelAnimationFrame(prediction.rafId)
    }
  }

  private startDomObserver(): void {
    if (typeof document === "undefined") {
      return
    }

    this.domObserver = new MutationObserver(this.handleDomMutations)
    this.domObserver.observe(document.documentElement, { childList: true, subtree: true })
  }

  private stopDomObserver(): void {
    this.domObserver?.disconnect()
    this.domObserver = null
  }

  private refreshConnection(): void {
    const isLimitedConnection = hasConnectionLimitations(this._settings.minimumConnectionType)
    if (isLimitedConnection === this.isLimitedConnection) {
      return
    }

    this.isLimitedConnection = isLimitedConnection
    this.snapshot = null
    for (const entry of this.elementEntries.values()) {
      this.updateElementState(entry, {})
    }
  }

  private handleDomMutations = (mutationsList: MutationRecord[]): void => {
    if (!mutationsList.length) {
      return
    }

    this.prediction?.predictor?.invalidateTabCache?.()

    if (
      !mutationsList.some(
        m => m.type === "childList" && (m.removedNodes.length > 0 || m.addedNodes.length > 0)
      )
    ) {
      return
    }

    for (const entry of this.elementEntries.values()) {
      this.updateElementState(entry, { lifecycle: lifecycleOf(entry.element) })
    }
  }

  public setSettings(props: Partial<ForesightManagerSettingsInput>): void {
    const settings = { ...this._settings }
    const changedSettings = applySettingsChanges(settings, props)
    if (changedSettings.length === 0) {
      return
    }

    this._settings = settings
    this.predictorContext.settings = settings
    this.snapshot = null

    for (const change of changedSettings) {
      switch (change.setting) {
        case "touchDeviceStrategy":
          if (this.prediction && this.currentDeviceStrategy === "touch") {
            this.restartPredictor(this.prediction)
          }
          break
        case "defaultHitSlop":
          this.applyDefaultHitSlop()
          break
        case "minimumConnectionType":
          this.refreshConnection()
          break
        case "setDataAttributes": {
          const syncAttributes = change.newValue ? applyDataAttributes : removeDataAttributes
          for (const entry of this.elementEntries.values()) {
            syncAttributes(entry.element, entry.state)
          }
          break
        }
      }
    }

    this.eventEmitter.emit({
      type: "managerSettingsChanged",
      timestamp: Date.now(),
      managerData: this.getSnapshot(),
      updatedSettings: changedSettings,
    })
  }

  private applyDefaultHitSlop(): void {
    const hitSlop = this._settings.defaultHitSlop
    for (const entry of this.elementEntries.values()) {
      if (entry.hasOwnHitSlop) {
        continue
      }

      if (entry.state.isIntersectingWithViewport) {
        const originalRect = entry.element.getBoundingClientRect()
        this.updateElementBounds(entry, {
          originalRect,
          expandedRect: getExpandedRect(originalRect, hitSlop),
        })
      }
      this.updateElementState(entry, { hitSlop })
    }
  }
}
