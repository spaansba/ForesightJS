import type { ForesightElementState, ForesightOptions } from "js.foresight"

export type { ForesightOptions }

export type ForesightResult<T extends HTMLElement> = ForesightElementState & {
  elementRef: (node: T | null) => void
  reactivate: () => void
}
