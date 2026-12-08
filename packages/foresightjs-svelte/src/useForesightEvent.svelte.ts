import { untrack } from "svelte"
import { ForesightManager, type ForesightEvent, type ForesightEventMap } from "js.foresight"

/**
 * Subscribes to a ForesightManager event for the lifetime of the calling
 * component. Call during component initialization.
 */
export const useForesightEvent = <K extends ForesightEvent>(
  eventType: K,
  listener: (event: ForesightEventMap[K]) => void
): void => {
  $effect.pre(() => {
    const controller = new AbortController()
    ForesightManager.instance.addEventListener(eventType, event => untrack(() => listener(event)), {
      signal: controller.signal,
    })

    return () => controller.abort()
  })
}
