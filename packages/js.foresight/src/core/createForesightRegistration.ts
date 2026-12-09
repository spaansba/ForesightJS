import { UNREGISTERED_SNAPSHOT } from "../helpers/createInitialState"
import { ForesightManager, type ElementBinding } from "../managers/ForesightManager"
import type {
  BindableForesightRegistration,
  ForesightCallback,
  ForesightElement,
  ForesightElementState,
  ForesightOptions,
} from "../types/types"

type Binding = {
  element: ForesightElement
  registration: ElementBinding
  unsubscribe: (() => void) | null
}

/**
 * Creates a ForesightJS registration that can exist before a DOM element mounts
 * and survive element swaps. Safe to construct during SSR (never touches
 * `ForesightManager.instance` or the DOM until `register(element)` is called).
 */
export const createForesightRegistration = (
  initialOptions: ForesightOptions
): BindableForesightRegistration => {
  let currentOptions = { ...initialOptions }
  let binding: Binding | null = null
  const subscribers = new Set<() => void>()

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
        console.error(
          `Error in registration subscriber for ${currentOptions.name ?? "unnamed"}:`,
          error
        )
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

  const register = (element: ForesightElement | null | undefined): void => {
    const next = element ?? null
    const active = getBinding()

    if (next === (active?.element ?? null)) {
      return
    }

    // Only emit an unregistered notification if we are transitioning to unregistered,
    // not when swapping directly to another element.
    if (active) {
      unbind(active, next === null)
    }

    if (!next) {
      return
    }

    const nextBinding: Binding = {
      element: next,
      registration: ForesightManager.instance.bindElement(
        {
          ...currentOptions,
          element: next,
          callback: forwardCallback,
        },
        () => {
          if (binding !== nextBinding) {
            return
          }

          binding = null
          nextBinding.unsubscribe?.()
          notify()
        }
      ),
      unsubscribe: null,
    }
    binding = nextBinding

    syncSubscription()
    notify()
  }

  const unregister = (): void => {
    const active = getBinding()

    if (!active) {
      return
    }

    unbind(active, true)
  }

  const setOptions: BindableForesightRegistration["setOptions"] = nextOptions => {
    const active = getBinding()
    const prev = active
      ? { ...currentOptions, enabled: active.registration.getSnapshot().isEnabled }
      : currentOptions
    const resolved = typeof nextOptions === "function" ? nextOptions(prev) : nextOptions

    currentOptions = { ...resolved }
    active?.registration.setOptions({ ...resolved, callback: forwardCallback })
  }

  const reactivate = (): void => {
    const active = getBinding()

    if (active) {
      ForesightManager.instance.reactivate(active.element)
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
    register,
    unregister,
    setOptions,
    reactivate,
    subscribe,
    getSnapshot,
  }
}
