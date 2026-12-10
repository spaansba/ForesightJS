import { act } from "@testing-library/react"
import { createUnregisteredSnapshot, type ForesightElementState } from "js.foresight"
import { mockState } from "./setup"

// Pushes a new snapshot through the mocked manager and notifies every
// subscriber, like the real manager does on a state change.
export const emitSnapshot = async (partial: Partial<ForesightElementState>) => {
  await act(async () => {
    mockState.currentSnapshot = {
      ...createUnregisteredSnapshot(),
      lifecycle: "attached",
      isRegistered: true,
      ...partial,
    }
    mockState.listeners.forEach(l => l())
  })
}
