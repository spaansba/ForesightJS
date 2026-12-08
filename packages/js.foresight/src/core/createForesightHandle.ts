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

type Binding = {
  element: ForesightElement
  registration: ForesightRegisterResult
  unsubscribe: (() => void) | null
}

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
  let binding: Binding | null = null
  const subscribers = new Set<() => void>()

  const getManager = (): ForesightManager => manager ?? ForesightManager.instance
  const forwardCallback: ForesightCallback = (...args) => currentOptions.callback(...args)

  // Returns the active binding, evicting it if the element was unregistered
  // externally (e.g. via DevTools or ForesightManager.unregister).
  const getBinding = (): Binding | null => {
    if (!binding) {
      return null
    }
    if (!binding.registration.getSnapshot().isRegistered) {
      binding.unsubscribe?.()
      binding = null
      return null
    }
    return binding
  }

  const notify = (): void => {
    for (const listener of subscribers) {
      try {
        listener()
      } catch (error) {
        console.error(`Error in handle subscriber for ${currentOptions.name ?? "unnamed"}:`, error)
      }
    }
  }

  const onRegistrationChange = (): void => {
    getBinding()
    notify()
  }

  const syncSubscription = (): void => {
    const active = getBinding()
    if (!active) {
      return
    }
    if (subscribers.size > 0) {
      active.unsubscribe ??= active.registration.subscribe(onRegistrationChange)
    } else if (active.unsubscribe) {
      active.unsubscribe()
      active.unsubscribe = null
    }
  }

  const unbind = (active: Binding, shouldNotify: boolean): void => {
    binding = null
    active.unsubscribe?.()
    active.registration.unregister()

    if (shouldNotify) {
      notify()
    }
  }

  const attach = (element: ForesightElement | null | undefined): void => {
    const next = element ?? null
    const active = getBinding()
    if (next === (active?.element ?? null)) {
      return
    }

    // Only emit an unregistered notification if we are transitioning to detached,
    // not when swapping directly to another element.
    if (active) {
      unbind(active, next === null)
    }

    if (!next) {
      return
    }

    binding = {
      element: next,
      registration: getManager().register({
        ...currentOptions,
        element: next,
        callback: forwardCallback,
      }),
      unsubscribe: null,
    }
    syncSubscription()
    notify()
  }

  const detach = (element?: ForesightElement): void => {
    const active = getBinding()
    if (!active || (element !== undefined && element !== active.element)) {
      return
    }

    unbind(active, true)
  }

  const setOptions: ForesightHandle["setOptions"] = nextOptions => {
    const resolved = typeof nextOptions === "function" ? nextOptions(currentOptions) : nextOptions
    currentOptions = { ...resolved }
    getBinding()?.registration.setOptions({ ...resolved, callback: forwardCallback })
  }

  const reactivate = (): void => {
    const active = getBinding()
    if (active) {
      getManager().reactivate(active.element)
    }
  }

  const subscribe = (listener: () => void): (() => void) => {
    subscribers.add(listener)
    syncSubscription()

    return () => {
      subscribers.delete(listener)
      syncSubscription()
    }
  }

  const getSnapshot = (): ForesightElementState =>
    getBinding()?.registration.getSnapshot() ?? UNREGISTERED_SNAPSHOT

  return {
    attach,
    detach,
    setOptions,
    reactivate,
    subscribe,
    getSnapshot,
  }
}
