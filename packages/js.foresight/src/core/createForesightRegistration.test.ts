import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { UNREGISTERED_SNAPSHOT } from "../helpers/createInitialState"
import { ForesightManager } from "../managers/ForesightManager"
import { createForesightRegistration } from "./createForesightRegistration"

const makeButton = (id?: string) => {
  const el = document.createElement("button")
  if (id) {
    el.id = id
  }
  document.body.appendChild(el)
  return el
}

const triggerHit = async (el: Element) => {
  // @ts-expect-error - accessing private entry to deterministically invoke callback
  const entry = ForesightManager.instance.elementEntries.get(el)
  // @ts-expect-error - accessing private dispatcher to deterministically invoke callback
  ForesightManager.instance.callCallback(entry, { kind: "mouse", subType: "hover" })
  await new Promise(resolve => setTimeout(resolve, 0))
}

afterEach(() => {
  for (const el of Array.from(ForesightManager.instance.registeredElements.keys())) {
    ForesightManager.instance.unregister(el)
  }
  document.body.innerHTML = ""
})

describe("createForesightRegistration", () => {
  it("returns the shared frozen unregistered snapshot before register and after unregister", () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "cta" })

    const before = fs.getSnapshot()
    expect(before).toBe(UNREGISTERED_SNAPSHOT)
    expect(Object.isFrozen(before)).toBe(true)
    expect(Object.isFrozen(before.hitSlop)).toBe(true)
    expect(before.isRegistered).toBe(false)
    expect(fs.getSnapshot()).toBe(before)

    const el = makeButton()
    fs.register(el)
    expect(fs.getSnapshot().isRegistered).toBe(true)
    expect(fs.getSnapshot().name).toBe("cta")

    fs.unregister()
    expect(fs.getSnapshot()).toBe(before)
    expect(ForesightManager.instance.registeredElements.has(el)).toBe(false)
  })

  it("treats register(null) and register(undefined) as unregister, and same-element register as no-op", () => {
    const fs = createForesightRegistration({ callback: vi.fn() })
    const listener = vi.fn()
    fs.subscribe(listener)

    fs.register(null)
    fs.register(undefined)
    expect(listener).not.toHaveBeenCalled()

    const el = makeButton()
    fs.register(el)
    expect(listener).toHaveBeenCalledTimes(1)

    fs.register(el)
    expect(listener).toHaveBeenCalledTimes(1)

    fs.register(null)
    expect(listener).toHaveBeenCalledTimes(2)
    expect(fs.getSnapshot().isRegistered).toBe(false)
  })

  it("swaps elements cleanly without an intermediate unregistered notification", () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "btn" })
    const snapshots: boolean[] = []
    fs.subscribe(() => {
      snapshots.push(fs.getSnapshot().isRegistered)
    })

    const el1 = makeButton("first")
    const el2 = makeButton("second")

    fs.register(el1)
    expect(ForesightManager.instance.registeredElements.has(el1)).toBe(true)

    fs.register(el2)
    expect(ForesightManager.instance.registeredElements.has(el1)).toBe(false)
    expect(ForesightManager.instance.registeredElements.has(el2)).toBe(true)
    expect(snapshots).toEqual([true, true])

    fs.unregister()
    expect(snapshots).toEqual([true, true, false])
  })

  it("applies options set while unregistered on the next register", () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "initial" })
    fs.setOptions({ callback: vi.fn(), name: "updated", enabled: false })

    const el = makeButton()
    fs.register(el)

    expect(fs.getSnapshot().name).toBe("updated")
    expect(fs.getSnapshot().isEnabled).toBe(false)
  })

  it("supports functional setOptions updaters", () => {
    const cb = vi.fn()
    const fs = createForesightRegistration({ callback: cb, name: "cta", enabled: true })
    const el = makeButton()
    fs.register(el)

    fs.setOptions(prev => ({ ...prev, enabled: false }))
    expect(fs.getSnapshot().name).toBe("cta")
    expect(fs.getSnapshot().isEnabled).toBe(false)
  })

  it("forwards the latest callback without notifying subscribers or re-registering", async () => {
    const cb1 = vi.fn()
    const cb2 = vi.fn()
    const fs = createForesightRegistration({ callback: cb1, name: "cta" })
    const el = makeButton()
    fs.register(el)

    const listener = vi.fn()
    fs.subscribe(listener)

    const registerSpy = vi.spyOn(ForesightManager.instance, "register")
    fs.setOptions({ callback: cb2, name: "cta" })

    expect(registerSpy).not.toHaveBeenCalled()
    expect(listener).not.toHaveBeenCalled()
    registerSpy.mockRestore()

    await triggerHit(el)
    expect(cb1).not.toHaveBeenCalled()
    expect(cb2).toHaveBeenCalledTimes(1)
  })

  it("dedupes meta (incl. circular, Map, class instances) and hitSlop by content without emitting", () => {
    class Point {
      constructor(public x: number) {}
    }
    const circular = (v: number) => {
      const m: { v: number; self?: unknown } = { v }
      m.self = m
      return m
    }

    const cb = vi.fn()
    const fs = createForesightRegistration({
      callback: cb,
      name: "cta",
      meta: {
        route: { id: 1 },
        track: () => "a",
        map: new Map([[1, 2]]),
        point: new Point(1),
        loop: circular(1),
      },
      hitSlop: { top: 1, left: 2, right: 3, bottom: 4 },
    })
    const el = makeButton()
    fs.register(el)

    const initialSnapshot = fs.getSnapshot()
    const listener = vi.fn()
    fs.subscribe(listener)

    fs.setOptions({
      callback: cb,
      name: "cta",
      meta: {
        route: { id: 1 },
        track: () => "b",
        map: new Map([[1, 2]]),
        point: new Point(1),
        loop: circular(1),
      },
      hitSlop: { top: 1, left: 2, right: 3, bottom: 4 },
    })

    expect(listener).not.toHaveBeenCalled()
    expect(fs.getSnapshot()).toBe(initialSnapshot)

    fs.setOptions({
      callback: cb,
      name: "cta",
      meta: { route: { id: 2 }, track: () => "b" },
      hitSlop: { top: 1, left: 2, right: 3, bottom: 4 },
    })

    expect(listener).toHaveBeenCalledTimes(1)
    expect(fs.getSnapshot().meta).toEqual({ route: { id: 2 }, track: expect.any(Function) })
  })

  it("dedupes meta by content on handles returned from ForesightManager.register()", () => {
    const el = makeButton()
    const handle = ForesightManager.instance.register({
      element: el,
      callback: vi.fn(),
      meta: { nested: { v: 1 } },
    })
    const initial = handle.getSnapshot()
    const listener = vi.fn()
    handle.subscribe(listener)

    handle.setOptions(prev => ({ ...prev, meta: { nested: { v: 1 } } }))
    expect(listener).not.toHaveBeenCalled()
    expect(handle.getSnapshot()).toBe(initial)

    handle.setOptions(prev => ({ ...prev, meta: { nested: { v: 2 } } }))
    expect(listener).toHaveBeenCalledTimes(1)
    expect(handle.getSnapshot().meta).toEqual({ nested: { v: 2 } })
  })

  it("stays in sync when enabled is changed externally via ForesightManager.setElementEnabled", () => {
    const cb = vi.fn()
    const fs = createForesightRegistration({ callback: cb, name: "cta", enabled: true })
    const el = makeButton()
    fs.register(el)

    ForesightManager.instance.setElementEnabled(el, false)
    expect(fs.getSnapshot().isEnabled).toBe(false)

    // Functional updater sees the externally-toggled enabled state
    fs.setOptions(prev => ({ ...prev, name: "updated" }))
    expect(fs.getSnapshot().isEnabled).toBe(false)
    expect(fs.getSnapshot().name).toBe("updated")

    fs.setOptions({ callback: cb, name: "cta", enabled: true })
    expect(fs.getSnapshot().isEnabled).toBe(true)
  })

  it("handles external ForesightManager.unregister cleanly (subscribed and unsubscribed)", () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "cta" })
    const el = makeButton()
    const listener = vi.fn()
    fs.subscribe(listener)

    fs.register(el)
    expect(listener).toHaveBeenCalledTimes(1)

    ForesightManager.instance.unregister(el)
    expect(listener).toHaveBeenCalledTimes(2)
    expect(fs.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    // Subsequent unregister is a no-op (no duplicate notification)
    fs.unregister()
    expect(listener).toHaveBeenCalledTimes(2)

    // Can re-register the same element cleanly
    fs.register(el)
    expect(fs.getSnapshot().isRegistered).toBe(true)
    expect(ForesightManager.instance.registeredElements.has(el)).toBe(true)

    // Also works when nobody is subscribed
    const unsubFs = createForesightRegistration({ callback: vi.fn(), name: "unsub" })
    const el2 = makeButton()
    unsubFs.register(el2)
    ForesightManager.instance.unregister(el2)
    expect(unsubFs.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    unsubFs.register(el2)
    expect(unsubFs.getSnapshot().isRegistered).toBe(true)
  })

  it("reactivates a settled element via handle.reactivate()", async () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "cta" })
    // No-op while unregistered
    expect(() => fs.reactivate()).not.toThrow()

    const el = makeButton()
    fs.register(el)

    await triggerHit(el)
    expect(fs.getSnapshot().status).toBe("succeeded")

    fs.reactivate()
    expect(fs.getSnapshot().status).toBe("idle")
  })

  it("isolates throwing subscribers so other listeners still run", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const fs = createForesightRegistration({ callback: vi.fn(), name: "cta" })
    const bad = vi.fn(() => {
      throw new Error("boom")
    })
    const good = vi.fn()
    fs.subscribe(bad)
    fs.subscribe(good)

    const el = makeButton()
    expect(() => fs.register(el)).not.toThrow()
    expect(bad).toHaveBeenCalledTimes(1)
    expect(good).toHaveBeenCalledTimes(1)
    expect(errorSpy).toHaveBeenCalledTimes(1)
    errorSpy.mockRestore()
  })

  it("works when unregister is passed directly as a DOM event listener", () => {
    const el = makeButton()
    const reg = ForesightManager.instance.register({ element: el, callback: vi.fn(), name: "cta" })
    const controller = new AbortController()
    controller.signal.addEventListener("abort", reg.unregister)

    controller.abort()

    expect(reg.getSnapshot().isRegistered).toBe(false)
    expect(ForesightManager.instance.registeredElements.has(el)).toBe(false)
  })

  it("stops notifying after unsubscribe", () => {
    const fs = createForesightRegistration({ callback: vi.fn(), name: "cta" })
    const listener = vi.fn()
    const unsubscribe = fs.subscribe(listener)

    const el = makeButton()
    fs.register(el)
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    fs.unregister()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("does not hand out a component-owned registration from imperative manager.register()", () => {
    const el1 = makeButton("first")
    const comp = createForesightRegistration({ callback: vi.fn(), name: "comp" })
    comp.register(el1)

    const imp = ForesightManager.instance.register({
      element: el1,
      callback: vi.fn(),
      name: "imp",
    })

    expect(imp).not.toBe(comp)
    expect("register" in imp).toBe(false)
    expect(comp.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    imp.unregister()
    expect(ForesightManager.instance.registeredElements.has(el1)).toBe(false)
    // Re-registering comp restores its own stored options untouched
    comp.register(el1)
    expect(ForesightManager.instance.registeredElements.get(el1)?.name).toBe("comp")
  })

  it("notifies and unsubscribes a displaced registration even when state fields are unchanged", () => {
    const el = makeButton()
    const r1 = createForesightRegistration({ callback: vi.fn(), name: "same" })
    const r2 = createForesightRegistration({ callback: vi.fn(), name: "same" })

    const r1States: boolean[] = []
    r1.subscribe(() => r1States.push(r1.getSnapshot().isRegistered))

    r1.register(el)
    expect(r1States).toEqual([true])

    // Only callback differs, so state fields on the entry do not change
    r2.register(el)
    expect(r1States).toEqual([true, false])
    expect(r1.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    // Subsequent updates on r2 must not leak notifications to r1
    r2.setOptions(prev => ({ ...prev, name: "changed" }))
    expect(r1States).toEqual([true, false])
  })

  it("ignores unregister and setOptions from a registration superseded on the same element", () => {
    const el = makeButton()
    const r1 = createForesightRegistration({ callback: vi.fn(), name: "r1" })
    const r2 = createForesightRegistration({ callback: vi.fn(), name: "r2" })

    r1.register(el)
    r2.register(el)

    expect(r1.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)
    expect(r2.getSnapshot().name).toBe("r2")

    r1.setOptions({ callback: vi.fn(), name: "stale" })
    r1.unregister()

    expect(ForesightManager.instance.registeredElements.has(el)).toBe(true)
    expect(r2.getSnapshot().name).toBe("r2")
  })
})
