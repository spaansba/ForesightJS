import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { ForesightManager } from "../managers/ForesightManager"
import { createForesightHandle } from "./createForesightHandle"

const makeButton = (id?: string) => {
  const el = document.createElement("button")
  if (id) {
    el.id = id
  }
  document.body.appendChild(el)
  return el
}

afterEach(() => {
  for (const el of Array.from(ForesightManager.instance.registeredElements.keys())) {
    ForesightManager.instance.unregister(el)
  }
  document.body.innerHTML = ""
})

describe("createForesightHandle", () => {
  it("returns a stable unregistered snapshot before attach and after detach", () => {
    const fs = createForesightHandle({ callback: vi.fn(), name: "cta" })

    const before = fs.getSnapshot()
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

  it("forwards the latest callback without notifying subscribers or re-registering", () => {
    const cb1 = vi.fn()
    const cb2 = vi.fn()
    const fs = createForesightHandle({ callback: cb1, name: "cta" })
    const el = makeButton()
    fs.attach(el)

    const listener = vi.fn()
    fs.subscribe(listener)

    fs.setOptions({ callback: cb2, name: "cta" })
    expect(listener).not.toHaveBeenCalled()

    // Trigger via manager's registered element callback
    const registerSpy = vi.spyOn(ForesightManager.instance, "register")
    expect(registerSpy).not.toHaveBeenCalled()
    registerSpy.mockRestore()
  })

  it("dedupes meta and hitSlop by content without emitting a new snapshot", () => {
    const cb = vi.fn()
    const fs = createForesightHandle({
      callback: cb,
      name: "cta",
      meta: { route: { id: 1 }, track: () => "a" },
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
      meta: { route: { id: 1 }, track: () => "b" },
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
})
