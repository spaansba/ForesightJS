import type { Attachment } from "svelte/attachments"
import type { ForesightElementState, ForesightOptions } from "js.foresight"

export type { ForesightOptions }

/** Options, or a getter so reactive options update the registration in place. */
export type ForesightOptionsInput = ForesightOptions | (() => ForesightOptions)

export type ForesightResult = {
  /** Attach to one element with `{@attach result.attach}`. */
  attach: Attachment
  /** Reactive state snapshot. Read it through the result to keep reactivity. */
  readonly state: Readonly<ForesightElementState>
  /** Makes a settled element fire again without waiting for `reactivateAfter`. */
  reactivate: () => void
}
