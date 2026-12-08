import { UNREGISTERED_SNAPSHOT } from "../helpers/createInitialState"
import { ForesightManager } from "../managers/ForesightManager"
import type {
  ForesightCallback,
  ForesightElement,
  ForesightElementState,
  ForesightHandle,
  ForesightRegisterOptionsWithoutElement,
  ForesightRegisterResult,
} from "../types/types"

/**
 * Identity helper for defining reusable, strongly typed foresight option
 * objects (matching TanStack's `queryOptions` pattern).
 */
export const foresightOptions = <T extends ForesightRegisterOptionsWithoutElement>(options: T): T =>
  options

/**
 * Creates a detachable ForesightJS handle that can exist before a DOM element
 * mounts and survive element swaps. Safe to construct during SSR (never touches
 * `ForesightManager.instance` or the DOM until `attach(element)` is called).
 */
export const createForesightHandle = (
  initialOptions: ForesightRegisterOptionsWithoutElement,
  manager?: ForesightManager
): ForesightHandle => {
  let currentOptions = { ...initialOptions }
  let currentElement: ForesightElement | null = null
  let registration: ForesightRegisterResult | null = null
  let unsubscribeRegistration: (() => void) | null = null
  const subscribers = new Set<() => void>()

  const getManager = (): ForesightManager => manager ?? ForesightManager.instance
  const forwardCallback: ForesightCallback = (...args) => currentOptions.callback(...args)

  const notify = (): void => {
    for (const listener of subscribers) {
      try {
        listener()
      } catch (error) {
        console.error(`Error in handle subscriber for ${currentOptions.name ?? "unnamed"}:`, error)
      }
    }
  }

  const clearAttachment = (): void => {
    currentElement = null
    unsubscribeRegistration?.()
    unsubscribeRegistration = null
    registration = null
  }

  const onRegistrationChange = (): void => {
    if (registration && !registration.getSnapshot().isRegistered) {
      clearAttachment()
    }
    notify()
  }

  const syncRegistrationSubscription = (): void => {
    if (registration && subscribers.size > 0) {
      unsubscribeRegistration ??= registration.subscribe(onRegistrationChange)
    } else if (unsubscribeRegistration) {
      unsubscribeRegistration()
      unsubscribeRegistration = null
    }
  }

  const detachInternal = (shouldNotify: boolean): void => {
    if (!currentElement && !registration) {
      return
    }

    const wasRegistered = registration?.getSnapshot().isRegistered ?? false
    const prev = registration
    clearAttachment()
    prev?.unregister()

    if (shouldNotify && wasRegistered) {
      notify()
    }
  }

  const attach = (element: ForesightElement | null | undefined): void => {
    const next = element ?? null
    if (next === currentElement && (!next || registration?.getSnapshot().isRegistered)) {
      return
    }

    // Only emit an unregistered notification if we are transitioning to detached,
    // not when swapping directly to another element.
    detachInternal(next === null)

    if (!next) {
      return
    }

    currentElement = next
    registration = getManager().register({
      ...currentOptions,
      element: next,
      callback: forwardCallback,
    })
    syncRegistrationSubscription()
    notify()
  }

  const detach = (element?: ForesightElement): void => {
    if (element !== undefined && element !== currentElement) {
      return
    }

    detachInternal(true)
  }

  const setOptions: ForesightHandle["setOptions"] = nextOptions => {
    const resolved = typeof nextOptions === "function" ? nextOptions(currentOptions) : nextOptions
    currentOptions = { ...resolved }
    registration?.setOptions({ ...resolved, callback: forwardCallback })
  }

  const reactivate = (): void => {
    if (currentElement) {
      getManager().reactivate(currentElement)
    }
  }

  const subscribe = (listener: () => void): (() => void) => {
    subscribers.add(listener)
    syncRegistrationSubscription()

    return () => {
      subscribers.delete(listener)
      syncRegistrationSubscription()
    }
  }

  const getSnapshot = (): ForesightElementState => {
    const snapshot = registration?.getSnapshot()
    return snapshot?.isRegistered ? snapshot : UNREGISTERED_SNAPSHOT
  }

  return {
    attach,
    detach,
    setOptions,
    reactivate,
    subscribe,
    getSnapshot,
  }
}
