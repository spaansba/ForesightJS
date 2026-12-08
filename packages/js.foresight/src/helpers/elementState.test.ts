import { describe, expect, it } from "vite-plus/test"
import { createUnregisteredSnapshot } from "./createInitialState"
import {
  deriveState,
  isScannable,
  needsGlobalListeners,
  reactivateDelay,
  rearm,
  type ElementPatch,
} from "./elementState"

const state = (patch: ElementPatch = {}) =>
  deriveState({
    ...createUnregisteredSnapshot(false),
    isRegistered: true,
    isEnabled: true,
    isIntersectingWithViewport: true,
    reactivateAfter: 1000,
    ...patch,
  })

describe("deriveState", () => {
  it.each([
    ["armed", { isActive: true, isPredicted: false, isCallbackRunning: false }],
    ["running", { isActive: true, isPredicted: true, isCallbackRunning: true }],
    ["fired", { isActive: false, isPredicted: true, isCallbackRunning: false }],
  ] as const)("derives flags for an eligible %s element", (phase, flags) => {
    expect(state({ phase })).toMatchObject(flags)
  })

  it.each([
    { isRegistered: false },
    { isEnabled: false },
    { isLimitedConnection: true },
    { isParked: true },
  ])("is inactive in every phase when a gate is closed: %o", gate => {
    for (const phase of ["armed", "running", "fired"] as const) {
      expect(state({ ...gate, phase }).isActive).toBe(false)
    }
  })

  it("keeps the lifecycle flags when a gate closes", () => {
    expect(state({ phase: "running", isParked: true })).toMatchObject({
      isPredicted: true,
      isCallbackRunning: true,
    })
  })
})

describe("isScannable", () => {
  it("only scans armed, active elements in the viewport", () => {
    expect(isScannable(state())).toBe(true)
    expect(isScannable(state({ phase: "running" }))).toBe(false)
    expect(isScannable(state({ isEnabled: false }))).toBe(false)
    expect(isScannable(state({ isIntersectingWithViewport: false }))).toBe(false)
  })
})

describe("reactivateDelay", () => {
  it("is the cooldown of an eligible fired element", () => {
    expect(reactivateDelay(state({ phase: "fired" }))).toBe(1000)
  })

  it.each([
    { phase: "armed" },
    { phase: "running" },
    { phase: "fired", reactivateAfter: Infinity },
    { phase: "fired", isParked: true },
    { phase: "fired", isEnabled: false },
  ] as const)("is undefined for %o", patch => {
    expect(reactivateDelay(state(patch))).toBeUndefined()
  })
})

describe("needsGlobalListeners", () => {
  it.each([
    [{}, true],
    [{ isParked: true, isEnabled: false }, true],
    [{ phase: "fired" }, true],
    [{ phase: "fired", reactivateAfter: Infinity }, false],
    [{ isEnabled: false }, false],
    [{ isRegistered: false }, false],
  ] as const)("%o → %s", (patch, expected) => {
    expect(needsGlobalListeners(state(patch))).toBe(expected)
  })
})

describe("rearm", () => {
  it("only re-arms fired elements", () => {
    expect(rearm("fired")).toBe("armed")
    expect(rearm("running")).toBe("running")
    expect(rearm("armed")).toBe("armed")
  })
})
