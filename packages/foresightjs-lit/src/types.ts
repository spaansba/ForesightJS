import type { ForesightOptions } from "js.foresight"

export type { ForesightOptions }

/** Options, or a getter re-read on every host update so options can follow component state. */
export type ForesightOptionsInput = ForesightOptions | (() => ForesightOptions)
