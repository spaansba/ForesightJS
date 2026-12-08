import type { ElementPhase, ForesightElementState } from "../types/types"

export type ElementInputs = Omit<ForesightElementState, "isActive">

export type ElementPatch = Partial<ElementInputs>

export const isSettled = (phase: ElementPhase): boolean =>
  phase === "succeeded" || phase === "failed"

export const deriveState = (
  inputs: ElementInputs,
  isLimitedConnection: boolean
): ForesightElementState => ({
  ...inputs,
  isActive:
    inputs.phase === "armed" &&
    inputs.isRegistered &&
    inputs.isEnabled &&
    !inputs.isParked &&
    !isLimitedConnection,
})

export const isScannable = (state: ForesightElementState): boolean =>
  state.isActive && state.isIntersectingWithViewport

export const reactivateDelay = (state: ElementInputs): number | undefined =>
  isSettled(state.phase) && state.reactivateAfter !== Infinity ? state.reactivateAfter : undefined
