import { DerivedMapView } from "../helpers/DerivedMapView"
import { areRectsEqual, getExpandedRect, normalizeHitSlop } from "../helpers/rectAndHitSlop"
import { hasConnectionLimitations, userUsesTouchDevice } from "../helpers/shouldRegister"
import {
  createElementInternal,
  createUnregisteredSnapshot,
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
import type { ForesightModuleDependencies } from "../core/BaseForesightModule"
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
  ForesightManagerData,
  ForesightManagerSettings,
  ForesightRegisterNodeListOptions,
  ForesightRegisterOptions,
  ForesightRegisterOptionsWithoutElement,
  ForesightRegisterResult,
  UpdateForsightManagerSettings,
} from "../types/types"
import type { DesktopHandler } from "./DesktopHandler"
import type { TouchDeviceHandler } from "./TouchDeviceHandler"

const UNREGISTERED_STATE = createUnregisteredSnapshot()

const isDesktopStrategy = (strategy: CurrentDeviceStrategy) =>
  strategy === "mouse" || strategy === "pen"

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
 * - Delegating element bounds observation to device handlers ({@link DesktopHandler}, {@link TouchDeviceHandler}).
 * - Automatically unregistering elements removed from the DOM using {@link MutationObserver}.
 * - Detecting broader layout shifts via {@link MutationObserver} to update element positions.
 *
 * It should be initialized once using {@link ForesightManager.initialize} and then
 * accessed via the static getter {@link ForesightManager.instance}.
 */
export class ForesightManager {
  private static manager: ForesightManager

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

  private desktopHandler: DesktopHandler | null = null
  private touchDeviceHandler: TouchDeviceHandler | null = null
  private currentlyActiveHandler: DesktopHandler | TouchDeviceHandler | null = null
  /** Bumped per strategy switch and on teardown so a stale lazy load never connects. */
  private deviceStrategyRequest = 0
  private handlerDependencies: ForesightModuleDependencies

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

    this.handlerDependencies = {
      elements: this.elementEntries,
      scannableElements: this.scannableElements,
      callCallback: this.callCallback.bind(this),
      emit: this.eventEmitter.emit.bind(this.eventEmitter),
      hasListeners: this.eventEmitter.hasListeners.bind(this.eventEmitter),
      updateElementState: this.updateElementState.bind(this),
      updateElementBounds: this.updateElementBounds.bind(this),
      settings: this._globalSettings,
    }
  }

  private async getOrCreateDesktopHandler(): Promise<DesktopHandler> {
    if (!this.desktopHandler) {
      const { DesktopHandler } = await import("./DesktopHandler")
      this.desktopHandler ??= new DesktopHandler(this.handlerDependencies)
    }

    return this.desktopHandler
  }

  private async getOrCreateTouchHandler(): Promise<TouchDeviceHandler> {
    if (!this.touchDeviceHandler) {
      const { TouchDeviceHandler } = await import("./TouchDeviceHandler")
      this.touchDeviceHandler ??= new TouchDeviceHandler(this.handlerDependencies)
    }

    return this.touchDeviceHandler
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
    if (!entry) {
      return undefined
    }

    return this.makeSubscribe(entry, "subscribers")(listener)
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
    if (!entry) {
      return undefined
    }

    return this.makeSubscribe(entry, "boundsSubscribers")(listener)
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

  public register(options: ForesightRegisterNodeListOptions): ForesightRegisterResult[]
  public register(options: ForesightRegisterOptions): ForesightRegisterResult
  public register(
    options: ForesightRegisterOptions | ForesightRegisterNodeListOptions
  ): ForesightRegisterResult | ForesightRegisterResult[] {
    const { element: elements, ...rest } = options

    if (elements instanceof NodeList) {
      return Array.from(elements, element => this.registerElement({ ...rest, element }))
    }

    return this.registerElement({ ...rest, element: elements })
  }

  private registerElement(options: ForesightRegisterOptions): ForesightRegisterResult {
    const previousEntry = this.elementEntries.get(options.element)

    if (previousEntry) {
      this.setElementOptions(previousEntry, options)

      return this.getHandle(previousEntry)
    }

    this.refreshConnection()

    const entry = createElementInternal(
      options,
      this.generateId(),
      this._globalSettings.defaultHitSlop,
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
    this.applyStateEffects(entry, UNREGISTERED_STATE, entry.state)

    this.eventEmitter.emit({
      type: "elementRegistered",
      timestamp: Date.now(),
      element: options.element,
      state: entry.state,
    })

    return this.getHandle(entry)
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

  private getHandle(entry: ForesightElementInternal): ForesightRegisterResult {
    return (entry.handle ??= {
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
      subscribeToBounds: this.makeSubscribe(entry, "boundsSubscribers"),
      getBounds: () => entry.bounds,
    })
  }

  /**
   * Updates the options of an already-registered element.
   * Only the provided fields are updated; omitted fields keep their current values.
   *
   * @throws Error if the element is not registered.
   */
  public updateElementOptions(
    element: ForesightElement,
    options: Partial<ForesightRegisterOptionsWithoutElement>
  ): ForesightElementState {
    const entry = this.elementEntries.get(element)
    if (!entry) {
      throw new Error("Cannot update options: element is not registered.")
    }

    return this.patchElementOptions(entry, options)
  }

  private setElementOptions(
    entry: ForesightElementInternal,
    options: ForesightRegisterOptionsWithoutElement
  ): void {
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
    options: Partial<ForesightRegisterOptionsWithoutElement>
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

    return this.updateElementState(entry, {
      name: options.name || current.name,
      meta: options.meta ?? current.meta,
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

    if (entry.subscribers) {
      for (const listener of entry.subscribers) {
        try {
          listener()
        } catch (error) {
          console.error(`Error in element subscriber for ${next.name}:`, error)
        }
      }
    }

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
      this.startPrediction()
      this.currentlyActiveHandler?.observeElement(entry.element)
    } else {
      this.activeCount--
      this.currentlyActiveHandler?.unobserveElement(entry.element)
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
    if (entry.boundsSubscribers) {
      for (const listener of entry.boundsSubscribers) {
        try {
          listener()
        } catch (error) {
          console.error(`Error in element bounds subscriber for ${entry.state.name}:`, error)
        }
      }
    }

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

  private async setDeviceStrategy(strategy: CurrentDeviceStrategy): Promise<void> {
    const request = ++this.deviceStrategyRequest

    this.currentlyActiveHandler?.disconnect()
    this.currentlyActiveHandler = null

    const handler = isDesktopStrategy(strategy)
      ? await this.getOrCreateDesktopHandler()
      : await this.getOrCreateTouchHandler()

    // A newer switch or a teardown happened while the handler was loading.
    if (request !== this.deviceStrategyRequest) {
      return
    }

    this.currentlyActiveHandler = handler
    handler.connect()
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.pendingPointerEvent = e

    if (e.pointerType !== this.currentDeviceStrategy) {
      this.eventEmitter.emit({
        type: "deviceStrategyChanged",
        timestamp: Date.now(),
        newStrategy: e.pointerType as CurrentDeviceStrategy,
        oldStrategy: this.currentDeviceStrategy,
      })

      this.currentDeviceStrategy = e.pointerType as CurrentDeviceStrategy
      void this.setDeviceStrategy(this.currentDeviceStrategy)
    }

    if (this.rafId) {
      return
    }

    this.rafId = requestAnimationFrame(() => {
      this.rafId = null

      if (this.pendingPointerEvent && isDesktopStrategy(this.currentDeviceStrategy)) {
        this.desktopHandler?.processMouseMovement(this.pendingPointerEvent)
      }
    })
  }

  private startPrediction(): void {
    if (this.isPredicting || typeof document === "undefined") {
      return
    }

    this.isPredicting = true
    void this.setDeviceStrategy(this.currentDeviceStrategy)
    document.addEventListener("pointermove", this.handlePointerMove, { passive: true })
  }

  private stopPrediction(): void {
    if (!this.isPredicting) {
      return
    }

    this.isPredicting = false
    this.deviceStrategyRequest++
    document.removeEventListener("pointermove", this.handlePointerMove)
    this.currentlyActiveHandler?.disconnect()
    this.currentlyActiveHandler = null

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

    this.desktopHandler?.invalidateTabCache()

    let hasChildListChange = false
    for (let i = 0; i < mutationsList.length; i++) {
      const mutation = mutationsList[i]
      if (
        mutation &&
        mutation.type === "childList" &&
        (mutation.removedNodes.length > 0 || mutation.addedNodes.length > 0)
      ) {
        hasChildListChange = true
        break
      }
    }

    if (!hasChildListChange) {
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
        case "enableTabPrediction":
          this.desktopHandler?.syncTabPrediction()
          break
        case "touchDeviceStrategy":
          this.touchDeviceHandler?.syncStrategy()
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
