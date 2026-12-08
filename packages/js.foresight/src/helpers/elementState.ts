import type { ElementStatus, ForesightElementState } from "../types/types"

export type ElementInputs = Omit<ForesightElementState, "isActive">

export type ElementPatch = Partial<ElementInputs>

export const isSettled = (status: ElementStatus): boolean =>
  status === "succeeded" || status === "failed"

export const deriveState = (
  inputs: ElementInputs,
  isLimitedConnection: boolean
): ForesightElementState => ({
  ...inputs,
  isActive:
    inputs.status === "idle" &&
    inputs.isRegistered &&
    inputs.isEnabled &&
    !inputs.isParked &&
    !isLimitedConnection,
})

export const isScannable = (state: ForesightElementState): boolean =>
  state.isActive && state.isIntersectingWithViewport

export const reactivateDelay = (state: ElementInputs): number | undefined =>
  isSettled(state.status) && Number.isFinite(state.reactivateAfter)
    ? state.reactivateAfter
    : undefined
