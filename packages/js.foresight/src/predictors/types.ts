import type { ForesightEventEmitter } from "../core/ForesightEventEmitter"
import type { ElementPatch } from "../helpers/elementState"
import type {
  CallbackHitType,
  ElementBounds,
  ForesightElement,
  ForesightElementInternal,
  ForesightElementState,
  ForesightManagerSettings,
} from "../types/types"

export type PredictorContext = {
  elements: ReadonlyMap<ForesightElement, ForesightElementInternal>
  scannableElements: ReadonlySet<ForesightElementInternal>
  settings: ForesightManagerSettings
  emit: ForesightEventEmitter["emit"]
  hasListeners: ForesightEventEmitter["hasListeners"]
  callCallback: (entry: ForesightElementInternal, hitType: CallbackHitType) => void
  updateElementState: (
    entry: ForesightElementInternal,
    patch: ElementPatch
  ) => ForesightElementState
  updateElementBounds: (entry: ForesightElementInternal, next: ElementBounds) => ElementBounds
}

export type Predictor = {
  observe: (element: ForesightElement) => void
  unobserve: (element: ForesightElement) => void
  stop: () => void
  onPointerMove?: (e: PointerEvent) => void
  invalidateTabCache?: () => void
}
