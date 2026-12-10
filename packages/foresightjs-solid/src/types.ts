import type { Accessor } from "solid-js"
import type { ForesightElementState, ForesightOptions } from "js.foresight"

export type { ForesightOptions }

/** Options, or an accessor so reactive options update the registration in place. */
export type ForesightOptionsInput = ForesightOptions | Accessor<ForesightOptions>

export type ForesightRef = (element: Element) => void

export type ForesightResult = {
  /** Ref directive factory for one element: `ref={result.ref()}`. */
  ref: () => ForesightRef
  /** Reactive state snapshot of the registered element. */
  state: Accessor<ForesightElementState>
  /** Makes a settled element fire again without waiting for `reactivateAfter`. */
  reactivate: () => void
}
