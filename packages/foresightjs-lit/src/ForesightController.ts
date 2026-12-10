import type { ReactiveController, ReactiveControllerHost } from "lit"
import { ref } from "lit/directives/ref.js"
import {
  createForesightRegistration,
  UNREGISTERED_SNAPSHOT,
  type BindableForesightRegistration,
  type ForesightElementState,
} from "js.foresight"
import type { ForesightOptionsInput } from "./types.js"

/**
 * Registers one element and re-renders the host when its state changes.
 * Bind the element with `<a ${this.foresight.attach}>` and read `this.foresight.state`.
 */
export class ForesightController implements ReactiveController {
  readonly #host: ReactiveControllerHost
  readonly #options: ForesightOptionsInput
  #handle?: BindableForesightRegistration
  #unsubscribe?: () => void
  #isUpdating = false

  /** Element directive that registers the element it is bound to. */
  readonly attach = ref(element => this.#handle?.register(element))

  constructor(host: ReactiveControllerHost, options: ForesightOptionsInput) {
    this.#host = host
    this.#options = options
    host.addController(this)
  }

  /** Latest state snapshot of the attached element. */
  get state(): Readonly<ForesightElementState> {
    return this.#handle?.getSnapshot() ?? UNREGISTERED_SNAPSHOT
  }

  /** Makes a settled element fire again without waiting for `reactivateAfter`. */
  reactivate(): void {
    this.#handle?.reactivate()
  }

  hostConnected(): void {
    this.#subscribe()
  }

  hostUpdate(): void {
    this.#isUpdating = true

    if (!this.#handle) {
      this.#handle = createForesightRegistration(
        typeof this.#options === "function" ? this.#options() : this.#options
      )
      this.#subscribe()
    } else if (typeof this.#options === "function") {
      this.#handle.setOptions(this.#options())
    }
  }

  hostUpdated(): void {
    this.#isUpdating = false
  }

  hostDisconnected(): void {
    this.#unsubscribe?.()
    this.#unsubscribe = undefined
  }

  #subscribe(): void {
    if (this.#handle && !this.#unsubscribe) {
      this.#unsubscribe = this.#handle.subscribe(this.#onChange)
    }
  }

  readonly #onChange = () => {
    if (!this.#isUpdating) {
      this.#host.requestUpdate()

      return
    }

    this.#host.updateComplete.then(
      () => {
        if (this.#unsubscribe) {
          this.#host.requestUpdate()
        }
      },
      () => {}
    )
  }
}
