import type {
  ElementLifecycle,
  ElementStatus,
  ForesightElement,
  ForesightElementState,
} from "../types/types"

export type ElementInputs = Omit<ForesightElementState, "isActive" | "isRegistered">

export type ElementPatch = Partial<ElementInputs>

export const isSettled = (status: ElementStatus): boolean =>
  status === "succeeded" || status === "failed"

export const lifecycleOf = (element: ForesightElement): ElementLifecycle =>
  element.isConnected ? "attached" : "parked"

export const deriveState = (
  inputs: ElementInputs,
  isLimitedConnection: boolean
): ForesightElementState => ({
  ...inputs,
  isRegistered: inputs.lifecycle !== "unregistered",
  isActive:
    inputs.status === "idle" &&
    inputs.lifecycle === "attached" &&
    inputs.isEnabled &&
    !isLimitedConnection,
})

export const isScannable = (state: ForesightElementState): boolean =>
  state.isActive && state.isIntersectingWithViewport

export const reactivateDelay = (state: ElementInputs): number | undefined =>
  isSettled(state.status) && Number.isFinite(state.reactivateAfter)
    ? state.reactivateAfter
    : undefined
