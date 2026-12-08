import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { UNREGISTERED_SNAPSHOT } from "../helpers/createInitialState"
import { ForesightManager } from "../managers/ForesightManager"
import { createForesightHandle, foresightOptions } from "./createForesightHandle"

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

describe("createForesightHandle", () => {
  it("returns the shared frozen unregistered snapshot before attach and after detach", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })

    const before = fs.getSnapshot()
    expect(before).toBe(UNREGISTERED_SNAPSHOT)
    expect(Object.isFrozen(before)).toBe(true)
    expect(Object.isFrozen(before.hitSlop)).toBe(true)
    expect(before.isRegistered).toBe(false)
    expect(fs.getSnapshot()).toBe(before)

    const el = makeButton()
    fs.attach(el)
    expect(fs.getSnapshot().isRegistered).toBe(true)
    expect(fs.getSnapshot().name).toBe("cta")

    fs.detach()
    expect(fs.getSnapshot()).toBe(before)
    expect(ForesightManager.instance.registeredElements.has(el)).toBe(false)
  })

  it("treats attach(null) and attach(undefined) as detach, and same-element attach as no-op", () => {
    const fs = createForesightHandle({ callback: vi.fn() })
    const listener = vi.fn()
    fs.subscribe(listener)

    fs.attach(null)
    fs.attach(undefined)
    expect(listener).not.toHaveBeenCalled()

    const el = makeButton()
    fs.attach(el)
    expect(listener).toHaveBeenCalledTimes(1)

    fs.attach(el)
    expect(listener).toHaveBeenCalledTimes(1)

    fs.attach(null)
    expect(listener).toHaveBeenCalledTimes(2)
    expect(fs.getSnapshot().isRegistered).toBe(false)
  })

  it("swaps elements cleanly without an intermediate unregistered notification", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "btn" })
    const snapshots: boolean[] = []
    fs.subscribe(() => {
      snapshots.push(fs.getSnapshot().isRegistered)
    })

    const el1 = makeButton("first")
    const el2 = makeButton("second")

    fs.attach(el1)
    expect(ForesightManager.instance.registeredElements.has(el1)).toBe(true)

    fs.attach(el2)
    expect(ForesightManager.instance.registeredElements.has(el1)).toBe(false)
    expect(ForesightManager.instance.registeredElements.has(el2)).toBe(true)
    expect(snapshots).toEqual([true, true])

    fs.detach()
    expect(snapshots).toEqual([true, true, false])
  })

  it("applies options set while detached on the next attach", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "initial" })
    fs.setOptions({ callback: vi.fn(), name: "updated", enabled: false })

    const el = makeButton()
    fs.attach(el)

    expect(fs.getSnapshot().name).toBe("updated")
    expect(fs.getSnapshot().isEnabled).toBe(false)
  })

  it("supports functional setOptions updaters", () => {
    const cb = vi.fn()
    const fs = createForesightHandle({ callback: cb, name: "cta", enabled: true })
    const el = makeButton()
    fs.attach(el)

    fs.setOptions(prev => ({ ...prev, enabled: false }))
    expect(fs.getSnapshot().name).toBe("cta")
    expect(fs.getSnapshot().isEnabled).toBe(false)
  })

  it("forwards the latest callback without notifying subscribers or re-registering", async () => {
    const cb1 = vi.fn()
    const cb2 = vi.fn()
    const fs = createForesightHandle({ callback: cb1, name: "cta" })
    const el = makeButton()
    fs.attach(el)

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
    const fs = createForesightHandle({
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
    fs.attach(el)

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

  it("dedupes meta by content in ForesightManager.updateElementOptions too", () => {
    const el = makeButton()
    const reg = ForesightManager.instance.register({
      element: el,
      callback: vi.fn(),
      meta: { nested: { v: 1 } },
    })
    const initial = reg.getSnapshot()
    const listener = vi.fn()
    reg.subscribe(listener)

    ForesightManager.instance.updateElementOptions(el, { meta: { nested: { v: 1 } } })
    expect(listener).not.toHaveBeenCalled()
    expect(reg.getSnapshot()).toBe(initial)

    ForesightManager.instance.updateElementOptions(el, { meta: { nested: { v: 2 } } })
    expect(listener).toHaveBeenCalledTimes(1)
    expect(reg.getSnapshot().meta).toEqual({ nested: { v: 2 } })
  })

  it("stays in sync when options are changed externally via ForesightManager.updateElementOptions", () => {
    const cb = vi.fn()
    const fs = createForesightHandle({ callback: cb, name: "cta", enabled: true })
    const el = makeButton()
    fs.attach(el)

    ForesightManager.instance.updateElementOptions(el, { enabled: false })
    expect(fs.getSnapshot().isEnabled).toBe(false)

    fs.setOptions({ callback: cb, name: "cta", enabled: true })
    expect(fs.getSnapshot().isEnabled).toBe(true)
  })

  it("handles external ForesightManager.unregister cleanly (subscribed and unsubscribed)", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })
    const el = makeButton()
    const listener = vi.fn()
    fs.subscribe(listener)

    fs.attach(el)
    expect(listener).toHaveBeenCalledTimes(1)

    ForesightManager.instance.unregister(el)
    expect(listener).toHaveBeenCalledTimes(2)
    expect(fs.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    // Subsequent detach is a no-op (no duplicate notification)
    fs.detach()
    expect(listener).toHaveBeenCalledTimes(2)

    // Can re-attach the same element cleanly
    fs.attach(el)
    expect(fs.getSnapshot().isRegistered).toBe(true)
    expect(ForesightManager.instance.registeredElements.has(el)).toBe(true)

    // Also works when nobody is subscribed
    const unsubFs = createForesightHandle({ callback: vi.fn(), name: "unsub" })
    const el2 = makeButton()
    unsubFs.attach(el2)
    ForesightManager.instance.unregister(el2)
    expect(unsubFs.getSnapshot()).toBe(UNREGISTERED_SNAPSHOT)

    unsubFs.attach(el2)
    expect(unsubFs.getSnapshot().isRegistered).toBe(true)
  })

  it("reactivates a settled element via handle.reactivate()", async () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })
    // No-op while detached
    expect(() => fs.reactivate()).not.toThrow()

    const el = makeButton()
    fs.attach(el)

    await triggerHit(el)
    expect(fs.getSnapshot().status).toBe("succeeded")

    fs.reactivate()
    expect(fs.getSnapshot().status).toBe("idle")
  })

  it("isolates throwing subscribers so other listeners still run", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })
    const bad = vi.fn(() => {
      throw new Error("boom")
    })
    const good = vi.fn()
    fs.subscribe(bad)
    fs.subscribe(good)

    const el = makeButton()
    expect(() => fs.attach(el)).not.toThrow()
    expect(bad).toHaveBeenCalledTimes(1)
    expect(good).toHaveBeenCalledTimes(1)
    expect(errorSpy).toHaveBeenCalledTimes(1)
    errorSpy.mockRestore()
  })

  it("supports passing an explicit manager instance", () => {
    const register = vi.fn().mockReturnValue({
      unregister: vi.fn(),
      setOptions: vi.fn(),
      subscribe: vi.fn(() => vi.fn()),
      getSnapshot: () => ({ ...UNREGISTERED_SNAPSHOT, isRegistered: true, name: "injected" }),
      subscribeToBounds: vi.fn(() => vi.fn()),
      getBounds: vi.fn(),
    })
    const reactivate = vi.fn()
    const customManager = { register, reactivate } as unknown as ForesightManager

    const fs = createForesightHandle({ callback: vi.fn(), name: "injected" }, customManager)
    const el = makeButton()
    fs.attach(el)
    fs.reactivate()

    expect(register).toHaveBeenCalledTimes(1)
    expect(reactivate).toHaveBeenCalledWith(el)
    expect(fs.getSnapshot().name).toBe("injected")
  })

  it("ignores detach(element) when a different element is currently attached", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })
    const el1 = makeButton("first")
    const el2 = makeButton("second")

    fs.attach(el1)
    fs.attach(el2)

    fs.detach(el1)
    expect(fs.getSnapshot().isRegistered).toBe(true)
    expect(ForesightManager.instance.registeredElements.has(el2)).toBe(true)

    fs.detach(el2)
    expect(fs.getSnapshot().isRegistered).toBe(false)
    expect(ForesightManager.instance.registeredElements.has(el2)).toBe(false)
  })

  it("stops notifying after unsubscribe", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })
    const listener = vi.fn()
    const unsubscribe = fs.subscribe(listener)

    const el = makeButton()
    fs.attach(el)
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    fs.detach()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("foresightOptions returns the exact options object passed in", () => {
    const opts = foresightOptions({ callback: vi.fn(), name: "shared", hitSlop: 20 })
    expect(opts.name).toBe("shared")
    expect(opts.hitSlop).toBe(20)
  })
})
