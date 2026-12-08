import { describe, expect, it } from "vite-plus/test"
import { createUnregisteredSnapshot } from "./createInitialState"
import {
  deriveState,
  isScannable,
  isSettled,
  reactivateDelay,
  type ElementPatch,
} from "./elementState"

const state = (patch: ElementPatch = {}, isLimitedConnection = false) =>
  deriveState(
    {
      ...createUnregisteredSnapshot(),
      isRegistered: true,
      isEnabled: true,
      isIntersectingWithViewport: true,
      reactivateAfter: 1000,
      ...patch,
    },
    isLimitedConnection
  )

describe("deriveState", () => {
  it.each([
    ["armed", true],
    ["running", false],
    ["succeeded", false],
    ["failed", false],
  ] as const)("an eligible %s element has isActive %s", (phase, isActive) => {
    expect(state({ phase }).isActive).toBe(isActive)
  })

  it.each([{ isRegistered: false }, { isEnabled: false }, { isParked: true }])(
    "an armed element is inactive when %o",
    gate => {
      expect(state(gate).isActive).toBe(false)
    }
  )

  it("an armed element is inactive on a limited connection", () => {
    expect(state({}, true).isActive).toBe(false)
  })
})

describe("isScannable", () => {
  it("only scans active elements in the viewport", () => {
    expect(isScannable(state())).toBe(true)
    expect(isScannable(state({ phase: "running" }))).toBe(false)
    expect(isScannable(state({ isIntersectingWithViewport: false }))).toBe(false)
  })
})

describe("reactivateDelay", () => {
  it.each(["succeeded", "failed"] as const)("is the cooldown of a %s element", phase => {
    expect(reactivateDelay(state({ phase }))).toBe(1000)
  })

  it("keeps running while a gate is closed", () => {
    expect(reactivateDelay(state({ phase: "succeeded", isEnabled: false, isParked: true }))).toBe(
      1000
    )
  })

  it.each([
    { phase: "armed" },
    { phase: "running" },
    { phase: "succeeded", reactivateAfter: Infinity },
  ] as const)("is undefined for %o", patch => {
    expect(reactivateDelay(state(patch))).toBeUndefined()
  })
})

describe("isSettled", () => {
  it("is true only for completed phases", () => {
    const phases = ["armed", "running", "succeeded", "failed"] as const
    expect(phases.map(isSettled)).toEqual([false, false, true, true])
  })
})
