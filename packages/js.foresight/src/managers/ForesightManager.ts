import { DerivedMapView } from "../helpers/DerivedMapView"
import { areRectsEqual, getExpandedRect, normalizeHitSlop } from "../helpers/rectAndHitSlop"
import { isDeepEqual } from "../helpers/isDeepEqual"
import { hasConnectionLimitations, userUsesTouchDevice } from "../helpers/shouldRegister"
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
  reactivateDelay,
  type ElementPatch,
} from "../helpers/elementState"
import { ForesightEventEmitter } from "../core/ForesightEventEmitter"
import { createForesightRegistration } from "../core/createForesightRegistration"
import { applySettingsChanges, createSettings } from "./SettingsManager"
import type {
  CallbackHitType,
  callbackStatus,
  CurrentDeviceStrategy,
  ElementBounds,
  ElementUnregisteredReason,
  ForesightElement,
  ForesightElementInternal,
  ForesightElementState,
  ForesightEvent,
  ForesightEventListener,
  ForesightRegistration,
  ForesightManagerData,
  ForesightManagerSettings,
  ForesightRegisterNodeListOptions,
  ForesightRegisterOptions,
  ForesightOptions,
  UpdateForsightManagerSettings,
} from "../types/types"
import type { Predictor, PredictorContext } from "../predictors/types"
import { startDesktopPredictor } from "../predictors/DesktopPredictor"
import { startViewportPredictor } from "../predictors/ViewportPredictor"
import { startTouchStartPredictor } from "../predictors/TouchStartPredictor"

const startPredictor = (
  strategy: CurrentDeviceStrategy,
  ctx: PredictorContext
): Predictor | null => {
  if (strategy === "mouse" || strategy === "pen") {
    return startDesktopPredictor(ctx)
  }

  switch (ctx.settings.touchDeviceStrategy) {
    case "viewport":
      return startViewportPredictor(ctx)
    case "onTouchStart":
      return startTouchStartPredictor(ctx)
    case "none":
      return null
  }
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
 * - Handling global settings for prediction behavior (e.g., prediction time, tab offset).
 * - Delegating element observation to the predictor for the current device strategy.
 * - Automatically unregistering elements removed from the DOM using {@link MutationObserver}.
 * - Detecting broader layout shifts via {@link MutationObserver} to update element positions.
 *
 * It should be initialized once using {@link ForesightManager.initialize} and then
 * accessed via the static getter {@link ForesightManager.instance}.
 */
/** Internal manager-side binding owned by a {@link ForesightRegistration}. Not part of the public API. */
export type ElementBinding = {
  unregister: () => void
  setOptions: (options: ForesightOptions) => void
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => ForesightElementState
}

let bindRealManager: (
  manager: ForesightManager,
  options: ForesightRegisterOptions,
  handle: ForesightRegistration
) => ElementBinding

export const bindElementToManager = (
  options: ForesightRegisterOptions,
  handle: ForesightRegistration
): ElementBinding => {
  const manager = ForesightManager.instance
  if (manager instanceof ForesightManager) {
    return bindRealManager(manager, options, handle)
  }

  return (manager as ForesightManager).register(options)
}

export class ForesightManager {
  private static manager: ForesightManager

  static {
    bindRealManager = (manager, options, handle) => manager.bindElement(options, handle)
  }

  /** Internal entries containing full element data, callbacks, and subscribers. */
  private elementEntries: Map<ForesightElement, ForesightElementInternal> = new Map()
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

  private predictor: Predictor | null = null
  private predictorContext: PredictorContext

  private isPredicting = false
  private pendingPointerEvent: PointerEvent | null = null
  private rafId: number | null = null
  private domObserver: MutationObserver | null = null
  private currentDeviceStrategy: CurrentDeviceStrategy = userUsesTouchDevice() ? "touch" : "mouse"

  private eventEmitter = new ForesightEventEmitter()
  private _globalSettings: ForesightManagerSettings

  private constructor(initialSettings?: Partial<UpdateForsightManagerSettings>) {
    this._globalSettings = createSettings(initialSettings)
    this.isLimitedConnection = hasConnectionLimitations(this._globalSettings.minimumConnectionType)

    this.predictorContext = {
      elements: this.elementEntries,
      scannableElements: this.scannableElements,
      callCallback: this.callCallback.bind(this),
      emit: this.eventEmitter.emit.bind(this.eventEmitter),
      updateElementState: this.updateElementState.bind(this),
      updateElementBounds: this.updateElementBounds.bind(this),
      settings: this._globalSettings,
    }
  }

  public static initialize(props?: Partial<UpdateForsightManagerSettings>): ForesightManager {
    if (!this.isInitiated) {
      ForesightManager.manager = new ForesightManager(props)
    }

    return ForesightManager.manager
  }

  public static get isInitiated(): Readonly<boolean> {
    return !!ForesightManager.manager
  }

  public static get instance(): ForesightManager {
    return this.initialize()
  }

  private generateId(): string {
    return `foresight-${++this.idCounter}`
  }

  public addEventListener<K extends ForesightEvent>(
    eventType: K,
    listener: ForesightEventListener<K>,
    options?: { signal?: AbortSignal }
  ): void {
    this.eventEmitter.addEventListener(eventType, listener, options)
  }

  public removeEventListener<K extends ForesightEvent>(
    eventType: K,
    listener: ForesightEventListener<K>
  ): void {
    this.eventEmitter.removeEventListener(eventType, listener)
  }

  public hasListeners<K extends ForesightEvent>(eventType: K): boolean {
    return this.eventEmitter.hasListeners(eventType)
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

  public get getManagerData(): Readonly<ForesightManagerData> {
    return {
      registeredElements: this.registeredElements,
      globalSettings: this._globalSettings,
      currentDeviceStrategy: this.currentDeviceStrategy,
      isLimitedConnection: this.isLimitedConnection,
    }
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
    const previousEntry = this.elementEntries.get(element)

    if (previousEntry?.handle) {
      previousEntry.handle.setOptions(rest)

      return previousEntry.handle
    }

    const registration = createForesightRegistration(rest)
    registration.register(element)

    return registration
  }

  private bindElement(
    options: ForesightRegisterOptions,
    handle: ForesightRegistration
  ): ElementBinding {
    const previousEntry = this.elementEntries.get(options.element)

    if (previousEntry) {
      previousEntry.handle = handle
      this.setElementOptions(previousEntry, options)

      return this.createBinding(previousEntry)
    }

    this.refreshConnection()

    const entry = createElementInternal(
      options,
      this.generateId(),
      this._globalSettings.defaultHitSlop,
      this.isLimitedConnection
    )
    entry.handle = handle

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

    return this.createBinding(entry)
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
      this.updateElementState(entry, { isIntersectingWithViewport: initialViewportState(rect) })
    }
  }

  private isCurrent(entry: ForesightElementInternal): boolean {
    return this.elementEntries.get(entry.element) === entry
  }

  private createBinding(entry: ForesightElementInternal): ElementBinding {
    return {
      unregister: () => {
        if (this.isCurrent(entry)) {
          this.unregisterElement(entry.element)
        }
      },
      setOptions: options => {
        if (this.isCurrent(entry)) {
          this.setElementOptions(entry, options)
        }
      },
      subscribe: this.makeSubscribe(entry, "subscribers"),
      getSnapshot: () => entry.state,
    }
  }

  /**
   * Enables or disables prediction for a registered element without replacing
   * its other options. No-op if the element is not registered.
   */
  public setElementEnabled(element: ForesightElement, enabled: boolean): void {
    const entry = this.elementEntries.get(element)
    if (!entry) {
      return
    }

    this.updateElementState(entry, { isEnabled: enabled })
  }

  private setElementOptions(entry: ForesightElementInternal, options: ForesightOptions): void {
    this.patchElementOptions(
      entry,
      resolveElementOptions(
        { ...options, element: entry.element },
        this._globalSettings.defaultHitSlop
      )
    )
  }

  private patchElementOptions(
    entry: ForesightElementInternal,
    options: Partial<ForesightOptions>
  ): ForesightElementState {
    if (options.callback) {
      entry.callback = options.callback
    }

    const current = entry.state

    // Keep the current hitSlop reference when it is omitted or content-equal,
    // so updateElementState sees no change; otherwise remeasure and re-expand.
    // Bounds are updated BEFORE state so state subscribers read fresh geometry.
    let hitSlop = current.hitSlop
    if (options.hitSlop !== undefined) {
      const normalized = normalizeHitSlop(options.hitSlop)
      if (!areRectsEqual(normalized, hitSlop)) {
        hitSlop = normalized
        const originalRect = entry.element.getBoundingClientRect()
        this.updateElementBounds(entry, {
          originalRect,
          expandedRect: getExpandedRect(originalRect, hitSlop),
        })
      }
    }

    const meta =
      options.meta !== undefined && !isDeepEqual(options.meta, current.meta)
        ? options.meta
        : current.meta

    return this.updateElementState(entry, {
      name: options.name || current.name,
      meta,
      reactivateAfter: options.reactivateAfter ?? current.reactivateAfter,
      hitSlop,
      isEnabled: options.enabled ?? current.isEnabled,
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

    if (this._globalSettings.setDataAttributes) {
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
      if (this.isPredicting) {
        this.predictor?.observe(entry.element)
      } else {
        this.startPrediction()
      }
    } else {
      this.activeCount--
      this.predictor?.unobserve(entry.element)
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
    if (this.elementEntries.size === 0) {
      this.stopDomObserver()
    }

    const finalState = this.updateElementState(entry, {
      isRegistered: false,
      isParked: false,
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
    let errorMessage: string | null = null

    try {
      await Promise.resolve(entry.callback(entry.state, { hitType: callbackHitType }))
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : String(error)
      console.error(`Error in callback for element ${entry.state.name}:`, error)
    }

    const elapsed = performance.now() - start
    const status: callbackStatus = errorMessage === null ? "succeeded" : "failed"

    if (entry.state.status === "running") {
      this.updateElementState(entry, {
        status,
        durationMs: elapsed,
        error: errorMessage,
      })
    }

    if (this.eventEmitter.hasListeners("callbackCompleted")) {
      this.eventEmitter.emit({
        type: "callbackCompleted",
        timestamp: Date.now(),
        element: entry.element,
        state: entry.state,
        hitType: callbackHitType,
        elapsed,
        status,
        errorMessage,
        wasLastActiveElement: this.activeCount === 0,
      })
    }
  }

  private restartPredictor(): void {
    this.predictor?.stop()
    this.predictor = startPredictor(this.currentDeviceStrategy, this.predictorContext)
    if (!this.predictor) {
      return
    }

    for (const [element, entry] of this.elementEntries) {
      if (entry.state.isActive) {
        this.predictor.observe(element)
      }
    }
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.pendingPointerEvent = e

    if (e.pointerType && e.pointerType !== this.currentDeviceStrategy) {
      const prevStrategy = this.currentDeviceStrategy
      const nextStrategy = e.pointerType as CurrentDeviceStrategy
      this.eventEmitter.emit({
        type: "deviceStrategyChanged",
        timestamp: Date.now(),
        newStrategy: nextStrategy,
        oldStrategy: prevStrategy,
      })

      this.currentDeviceStrategy = nextStrategy
      if ((prevStrategy === "touch") !== (nextStrategy === "touch")) {
        this.restartPredictor()
      }
    }

    if (this.rafId || !this.predictor?.onPointerMove) {
      return
    }

    this.rafId = requestAnimationFrame(() => {
      this.rafId = null

      if (this.pendingPointerEvent) {
        this.predictor?.onPointerMove?.(this.pendingPointerEvent)
      }
    })
  }

  private startPrediction(): void {
    if (this.isPredicting || typeof document === "undefined") {
      return
    }

    this.isPredicting = true
    this.restartPredictor()
    document.addEventListener("pointermove", this.handlePointerMove, { passive: true })
  }

  private stopPrediction(): void {
    if (!this.isPredicting) {
      return
    }

    this.isPredicting = false
    document.removeEventListener("pointermove", this.handlePointerMove)
    this.predictor?.stop()
    this.predictor = null

    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }

    this.pendingPointerEvent = null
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
    const isLimitedConnection = hasConnectionLimitations(this._globalSettings.minimumConnectionType)
    if (isLimitedConnection === this.isLimitedConnection) {
      return
    }

    this.isLimitedConnection = isLimitedConnection
    for (const entry of this.elementEntries.values()) {
      this.updateElementState(entry, {})
    }
  }

  private handleDomMutations = (mutationsList: MutationRecord[]): void => {
    if (!mutationsList.length) {
      return
    }

    this.predictor?.invalidateTabCache?.()

    if (
      !mutationsList.some(
        m => m.type === "childList" && (m.removedNodes.length > 0 || m.addedNodes.length > 0)
      )
    ) {
      return
    }

    for (const entry of this.elementEntries.values()) {
      this.updateElementState(entry, { isParked: !entry.element.isConnected })
    }
  }

  public alterGlobalSettings(props?: Partial<UpdateForsightManagerSettings>): void {
    const changedSettings = applySettingsChanges(this._globalSettings, props)
    if (changedSettings.length === 0) {
      return
    }

    for (const change of changedSettings) {
      switch (change.setting) {
        case "touchDeviceStrategy":
          if (this.isPredicting && this.currentDeviceStrategy === "touch") {
            this.restartPredictor()
          }
          break
        case "defaultHitSlop":
          this.forceUpdateAllElementBounds()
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
      managerData: this.getManagerData,
      updatedSettings: changedSettings,
    })
  }

  private forceUpdateAllElementBounds(): void {
    for (const entry of this.elementEntries.values()) {
      if (!entry.state.isIntersectingWithViewport) {
        continue
      }

      const originalRect = entry.element.getBoundingClientRect()
      this.updateElementBounds(entry, {
        originalRect,
        expandedRect: getExpandedRect(originalRect, entry.state.hitSlop),
      })
    }
  }
}
