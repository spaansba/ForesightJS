import type { ElementPhase, ForesightElementState } from "../types/types"

type DerivedKey = "isActive" | "isPredicted" | "isCallbackRunning"

export type ElementInputs = Omit<ForesightElementState, DerivedKey>

export type ElementPatch = Partial<ElementInputs>

export const isEligible = (state: ElementInputs): boolean =>
  state.isRegistered && state.isEnabled && !state.isLimitedConnection && !state.isParked

export const deriveState = (inputs: ElementInputs): ForesightElementState => ({
  ...inputs,
  isActive: isEligible(inputs) && inputs.phase !== "fired",
  isPredicted: inputs.phase !== "armed",
  isCallbackRunning: inputs.phase === "running",
})

export const isScannable = (state: ForesightElementState): boolean =>
  state.isActive && state.phase === "armed" && state.isIntersectingWithViewport

export const reactivateDelay = (state: ElementInputs): number | undefined =>
  state.phase === "fired" && isEligible(state) && state.reactivateAfter !== Infinity
    ? state.reactivateAfter
    : undefined

export const needsGlobalListeners = (state: ForesightElementState): boolean =>
  state.isActive || state.isParked || reactivateDelay(state) !== undefined

export const rearm = (phase: ElementPhase): ElementPhase => (phase === "fired" ? "armed" : phase)
