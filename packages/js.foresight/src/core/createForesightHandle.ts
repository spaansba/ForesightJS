import { createUnregisteredSnapshot } from "../helpers/createInitialState"
import { isDeepEqual } from "../helpers/isDeepEqual"
import { ForesightManager } from "../managers/ForesightManager"
import type {
  ForesightCallback,
  ForesightElement,
  ForesightElementState,
  ForesightHandle,
  ForesightRegisterOptionsWithoutElement,
  ForesightRegisterResult,
} from "../types/types"

const UNREGISTERED_SNAPSHOT = createUnregisteredSnapshot()

const haveRegistrationOptionsChanged = (
  prev: ForesightRegisterOptionsWithoutElement,
  next: ForesightRegisterOptionsWithoutElement
): boolean =>
  !Object.is(prev.name, next.name) ||
  !Object.is(prev.reactivateAfter, next.reactivateAfter) ||
  !Object.is(prev.enabled, next.enabled) ||
  !isDeepEqual(prev.hitSlop, next.hitSlop) ||
  !isDeepEqual(prev.meta, next.meta)

/**
 * Creates a detachable ForesightJS handle that can exist before a DOM element
 * mounts and survive element swaps. Safe to construct during SSR (never touches
 * `ForesightManager.instance` or the DOM until `attach(element)` is called).
 */
export const createForesightHandle = (
  initialOptions: ForesightRegisterOptionsWithoutElement
): ForesightHandle => {
  let currentOptions = { ...initialOptions }
  let currentElement: ForesightElement | null = null
  let registration: ForesightRegisterResult | null = null
  let unsubscribeRegistration: (() => void) | null = null
  const subscribers = new Set<() => void>()

  const forwardCallback: ForesightCallback = (...args) => currentOptions.callback(...args)

  const notify = (): void => {
    for (const listener of subscribers) {
      listener()
    }
  }

  const syncRegistrationSubscription = (): void => {
    if (registration && subscribers.size > 0) {
      unsubscribeRegistration ??= registration.subscribe(notify)
    } else if (unsubscribeRegistration) {
      unsubscribeRegistration()
      unsubscribeRegistration = null
    }
  }

  const detachInternal = (shouldNotify: boolean): void => {
    if (!currentElement && !registration) {
      return
    }

    currentElement = null
    unsubscribeRegistration?.()
    unsubscribeRegistration = null

    const prev = registration
    registration = null
    prev?.unregister()

    if (shouldNotify) {
      notify()
    }
  }

  const attach = (element: ForesightElement | null | undefined): void => {
    const next = element ?? null
    if (next === currentElement) {
      return
    }

    // Only emit an unregistered notification if we are transitioning to detached,
    // not when swapping directly to another element.
    detachInternal(next === null)

    if (!next) {
      return
    }

    currentElement = next
    registration = ForesightManager.instance.register({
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

  const setOptions = (nextOptions: ForesightRegisterOptionsWithoutElement): void => {
    const changed = haveRegistrationOptionsChanged(currentOptions, nextOptions)
    currentOptions = { ...nextOptions }

    if (changed && registration) {
      registration.setOptions({ ...nextOptions, callback: forwardCallback })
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

  const getSnapshot = (): ForesightElementState =>
    registration?.getSnapshot() ?? UNREGISTERED_SNAPSHOT

  return {
    attach,
    detach,
    setOptions,
    subscribe,
    getSnapshot,
  }
}
