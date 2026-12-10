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
      lifecycle: "attached",
      isEnabled: true,
      isIntersectingWithViewport: true,
      reactivateAfter: 1000,
      ...patch,
    },
    isLimitedConnection
  )

describe("deriveState", () => {
  it.each([
    ["idle", true],
    ["running", false],
    ["succeeded", false],
    ["failed", false],
  ] as const)("an eligible %s element has isActive %s", (status, isActive) => {
    expect(state({ status }).isActive).toBe(isActive)
  })

  it.each([{ lifecycle: "unregistered" }, { lifecycle: "parked" }, { isEnabled: false }] as const)(
    "an idle element is inactive when %o",
    gate => {
      expect(state(gate).isActive).toBe(false)
    }
  )

  it("an idle element is inactive on a limited connection", () => {
    expect(state({}, true).isActive).toBe(false)
  })
})

describe("isScannable", () => {
  it("only scans active elements in the viewport", () => {
    expect(isScannable(state())).toBe(true)
    expect(isScannable(state({ status: "running" }))).toBe(false)
    expect(isScannable(state({ isIntersectingWithViewport: false }))).toBe(false)
  })
})

describe("reactivateDelay", () => {
  it.each(["succeeded", "failed"] as const)("is the cooldown of a %s element", status => {
    expect(reactivateDelay(state({ status }))).toBe(1000)
  })

  it("keeps running while a gate is closed", () => {
    expect(
      reactivateDelay(state({ status: "succeeded", isEnabled: false, lifecycle: "parked" }))
    ).toBe(1000)
  })

  it.each([
    { status: "idle" },
    { status: "running" },
    { status: "succeeded", reactivateAfter: Infinity },
    { status: "succeeded", reactivateAfter: Number.NaN },
  ] as const)("is undefined for %o", patch => {
    expect(reactivateDelay(state(patch))).toBeUndefined()
  })
})

describe("isSettled", () => {
  it("is true only for completed statuses", () => {
    const statuses = ["idle", "running", "succeeded", "failed"] as const
    expect(statuses.map(isSettled)).toEqual([false, false, true, true])
  })
})
