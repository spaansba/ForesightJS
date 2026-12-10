import type { ForesightCallback, ForesightElementState, ForesightOptions } from "js.foresight"
import type { Signal } from "@angular/core"

export type { ForesightOptions }

export type ForesightDirectiveValue = ForesightOptions | ForesightCallback | null | undefined

export type ForesightStateSignal = Signal<Readonly<ForesightElementState>>

export type ForesightResult = {
  readonly state: ForesightStateSignal
  setOptions: (options: ForesightOptions) => void
  reactivate: () => void
  unregister: () => void
}

export type ForesightDirectiveInputs = {
  value: ForesightDirectiveValue
} & {
  [K in Exclude<keyof ForesightOptions, "callback">]-?: ForesightOptions[K] | undefined
}
