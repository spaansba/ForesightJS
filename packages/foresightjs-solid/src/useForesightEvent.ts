import { onCleanup } from "solid-js"
import { ForesightManager, type ForesightEvent, type ForesightEventMap } from "js.foresight"

/**
 * Subscribes to a ForesightManager event for the lifetime of the calling
 * owner. Subscribes immediately, so it also sees registrations from the
 * component's own first render.
 */
export const useForesightEvent = <K extends ForesightEvent>(
  eventType: K,
  listener: (event: ForesightEventMap[K]) => void
): void => {
  if (typeof document === "undefined") {
    return
  }

  onCleanup(ForesightManager.instance.on(eventType, listener))
}
