import { LitElement, type ReactiveController, type ReactiveControllerHost } from "lit"
import type { Store } from "../shared/store"

// Light DOM so the page-wide Tailwind classes apply. `display: contents` keeps
// the custom element out of flex and grid layouts, like a framework component.
export class LightElement extends LitElement {
  override createRenderRoot() {
    return this
  }

  override connectedCallback() {
    super.connectedCallback()
    this.style.display = "contents"
  }
}

export const define = (tag: string, element: CustomElementConstructor) => {
  if (!customElements.get(tag)) {
    customElements.define(tag, element)
  }
}

export class StoreController<T> implements ReactiveController {
  readonly #host: ReactiveControllerHost
  readonly #store: Store<T>
  #off?: () => void

  constructor(host: ReactiveControllerHost, store: Store<T>) {
    this.#host = host
    this.#store = store
    host.addController(this)
  }

  get value() {
    return this.#store.get()
  }

  hostConnected() {
    this.#off = this.#store.subscribe(() => this.#host.requestUpdate())
  }

  hostDisconnected() {
    this.#off?.()
  }
}
