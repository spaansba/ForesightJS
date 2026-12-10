import { nothing } from "lit"
import { AsyncDirective } from "lit/async-directive.js"
import {
  directive,
  PartType,
  type DirectiveParameters,
  type ElementPart,
  type PartInfo,
} from "lit/directive.js"
import { createForesightRegistration, type BindableForesightRegistration } from "js.foresight"
import type { ForesightOptions } from "./types.js"

class ForesightDirective extends AsyncDirective {
  #handle?: BindableForesightRegistration
  #element?: Element

  constructor(partInfo: PartInfo) {
    super(partInfo)

    if (partInfo.type !== PartType.ELEMENT) {
      throw new Error("The `foresight` directive must be used in an element position")
    }
  }

  render(_options: ForesightOptions) {
    return nothing
  }

  override update(part: ElementPart, [options]: DirectiveParameters<this>) {
    if (this.#handle) {
      this.#handle.setOptions(options)
    } else {
      this.#handle = createForesightRegistration(options)
      this.#element = part.element
      if (this.isConnected) {
        this.#handle.register(part.element)
      }
    }

    return nothing
  }

  protected override disconnected() {
    this.#handle?.unregister()
  }

  protected override reconnected() {
    this.#handle?.register(this.#element)
  }
}

/**
 * Registers the element it is bound to: `<a ${foresight({ callback })}>`.
 * Options are re-applied in place on every render.
 */
export const foresight = directive(ForesightDirective)
