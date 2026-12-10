import { UNREGISTERED_SNAPSHOT } from "../helpers/createInitialState"
import { ForesightManager, type ElementBinding } from "../managers/ForesightManager"
import type {
  BindableForesightRegistration,
  ElementOwner,
  ForesightCallback,
  ForesightElement,
  ForesightElementState,
  ForesightOptions,
} from "../types/types"

type Binding = {
  element: ForesightElement
  registration: ElementBinding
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

  const owner: ElementOwner = {
    onChange: notify,
    onRelease: () => {
      if (!binding) {
        return
      }

      binding = null
      notify()
    },
  }

  const unregister = (): void => {
    binding?.registration.unregister()
  }

  const register = (element: ForesightElement | null | undefined): void => {
    const next = element ?? null

    if (next === (binding?.element ?? null)) {
      return
    }

    if (!next) {
      unregister()

      return
    }

    const previous = binding
    binding = null
    previous?.registration.unregister()

    binding = {
      element: next,
      registration: ForesightManager.instance.bindElement(
        { ...currentOptions, element: next, callback: forwardCallback },
        owner
      ),
    }
    notify()
  }

  const setOptions: BindableForesightRegistration["setOptions"] = nextOptions => {
    const prev = binding
      ? { ...currentOptions, enabled: binding.registration.getSnapshot().isEnabled }
      : currentOptions
    const resolved = typeof nextOptions === "function" ? nextOptions(prev) : nextOptions

    currentOptions = { ...resolved }
    binding?.registration.setOptions({ ...resolved, callback: forwardCallback })
  }

  const reactivate = (): void => {
    if (binding) {
      ForesightManager.instance.reactivate(binding.element)
    }
  }

  const subscribe = (listener: () => void): (() => void) => {
    subscribers.add(listener)

    return () => {
      subscribers.delete(listener)
    }
  }

  const getSnapshot = (): ForesightElementState =>
    binding?.registration.getSnapshot() ?? UNREGISTERED_SNAPSHOT

  return {
    register,
    unregister,
    setOptions,
    reactivate,
    subscribe,
    getSnapshot,
  }
}
