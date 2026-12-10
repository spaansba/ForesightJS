import type { ReactiveController, ReactiveControllerHost } from "lit"
import { ForesightManager, type ForesightEvent, type ForesightEventMap } from "js.foresight"

/** Subscribes to a ForesightManager event while the host is connected. */
export class ForesightEventController<K extends ForesightEvent> implements ReactiveController {
  readonly #eventType: K
  readonly #listener: (event: ForesightEventMap[K]) => void
  #off?: () => void

  constructor(
    host: ReactiveControllerHost,
    eventType: K,
    listener: (event: ForesightEventMap[K]) => void
  ) {
    this.#eventType = eventType
    this.#listener = listener
    host.addController(this)
  }

  hostConnected(): void {
    if (typeof document === "undefined") {
      return
    }

    this.#off = ForesightManager.instance.on(this.#eventType, this.#listener)
  }

  hostDisconnected(): void {
    this.#off?.()
    this.#off = undefined
  }
}
