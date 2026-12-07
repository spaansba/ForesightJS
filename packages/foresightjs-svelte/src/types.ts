import type { Attachment } from "svelte/attachments"
import type { ForesightElementState, ForesightRegisterOptionsWithoutElement } from "js.foresight"

export type ForesightOptions = ForesightRegisterOptionsWithoutElement

/** Options, or a getter so reactive options update the registration in place. */
export type ForesightOptionsInput = ForesightOptions | (() => ForesightOptions)

export type ForesightResult = {
  /** Attach to one element with `{@attach elementRef}`. */
  elementRef: Attachment
  /** Reactive state snapshot. Read it through the result to keep reactivity. */
  readonly state: Readonly<ForesightElementState>
}
