import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import type { PositionEntry } from "../helpers/createPositionObserver"
import type { ForesightManager as ForesightManagerClass } from "./ForesightManager"
import type {
  ElementStatus,
  ForesightCallback,
  ForesightElement,
  ForesightElementState,
  ForesightOptions,
} from "../types/types"

const device = vi.hoisted(() => ({
  hasConnectionLimitations: vi.fn(() => false),
  userUsesTouchDevice: vi.fn(() => false),
  connectionListeners: new Set<() => void>(),
  onConnectionChange(listener: () => void) {
    device.connectionListeners.add(listener)
  },
}))
vi.mock("../helpers/shouldRegister", () => device)

type PositionCallback = (entries: PositionEntry[]) => void
const positionObservers = vi.hoisted(() => new Set<PositionCallback>())
vi.mock("../helpers/createPositionObserver", () => ({
  createPositionObserver: (callback: PositionCallback) => {
    positionObservers.add(callback)

    return {
      observe() {},
      unobserve() {},
      disconnect() {
        positionObservers.delete(callback)
      },
    }
  },
}))

let ForesightManager: typeof ForesightManagerClass

const rectAt = (left = 100, top = 100) => new DOMRect(left, top, 100, 100)

const createElement = (id = "test-element", rect = rectAt()) => {
  const element = document.createElement("button")
  element.id = id
  element.getBoundingClientRect = () => rect
  element.getClientRects = () => ({ length: 1 }) as DOMRectList
  document.body.appendChild(element)

  return element
}

const createNodeList = (count: number) => {
  const container = document.createElement("div")
  document.body.appendChild(container)
  for (let i = 0; i < count; i++) {
    const element = createElement(`item-${i}`, rectAt(100 + i * 300))
    element.classList.add("foresight-item")
    container.appendChild(element)
  }

  return container.querySelectorAll<ForesightElement>(".foresight-item")
}

const setup = (options: Partial<ForesightOptions> = {}) => {
  const manager = ForesightManager.instance
  const element = createElement()
  const callback = vi.fn<ForesightCallback>()
  const result = manager.register({ element, callback, ...options })

  return { manager, element, callback, result, state: () => result.getSnapshot() }
}

const countActive = (manager: ForesightManagerClass) =>
  [...manager.registeredElements.values()].filter(state => state.isActive).length

const countParked = (manager: ForesightManagerClass) =>
  [...manager.registeredElements.values()].filter(state => state.lifecycle === "parked").length

const deferredCallback = () => {
  let resolve!: () => void
  const callback = vi.fn<ForesightCallback>(() => new Promise<void>(r => (resolve = r)))

  return { callback, resolve: () => resolve() }
}

const settle = async () => {
  await vi.dynamicImportSettled()
  await vi.advanceTimersByTimeAsync(0)
}

const pointerMove = (
  clientX: number,
  clientY: number,
  pointerType = "mouse",
  timeStamp?: number
) => {
  const event = new PointerEvent("pointermove", { clientX, clientY, pointerType })
  if (timeStamp !== undefined) {
    Object.defineProperty(event, "timeStamp", { value: timeStamp })
  }

  document.dispatchEvent(event)
  vi.advanceTimersToNextFrame()
}

const hover = async (element: Element) => {
  await settle()
  const { left, top } = element.getBoundingClientRect()
  pointerMove(left + 50, top + 50)
}

const tabTo = async (element: HTMLElement, shiftKey = false) => {
  await settle()
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey }))
  element.focus()
  await settle()
}

const reportPosition = (element: Element, rect: DOMRect, isIntersecting = true) => {
  positionObservers.forEach(callback =>
    callback([{ target: element, boundingClientRect: rect, isIntersecting }])
  )
}

const isListening = async (manager: ForesightManagerClass) => {
  const listener = vi.fn()
  const off = manager.on("mouseTrajectoryUpdate", listener)
  await settle()
  pointerMove(1000, 700)
  off()

  return listener.mock.calls.length > 0
}

const expectStatus = (state: ForesightElementState, status: ElementStatus, isActive: boolean) =>
  expect(state).toMatchObject({ status, isActive })

describe("ForesightManager", () => {
  beforeEach(async () => {
    vi.useFakeTimers()
    positionObservers.clear()
    vi.resetModules()
    ;({ ForesightManager } = await import("./ForesightManager"))
  })

  afterEach(() => {
    const manager = ForesightManager.instance
    for (const element of manager.registeredElements.keys()) {
      manager.unregister(element)
    }
    document.body.innerHTML = ""
    device.connectionListeners.clear()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  describe("Singleton", () => {
    it("creates one instance lazily", () => {
      expect(ForesightManager.isInitiated).toBe(false)

      const manager = ForesightManager.instance

      expect(ForesightManager.isInitiated).toBe(true)
      expect(ForesightManager.instance).toBe(manager)
    })

    it("applies settings from every initialize call", () => {
      const manager = ForesightManager.initialize({ trajectoryPredictionTime: 150 })
      ForesightManager.initialize({ trajectoryPredictionTime: 50 })

      expect(manager).toBe(ForesightManager.instance)
      expect(manager.getSnapshot().settings.trajectoryPredictionTime).toBe(50)
    })
  })

  describe("Registration", () => {
    it("registers an element with a unique id", () => {
      const manager = ForesightManager.instance
      const element1 = createElement("el1")
      const element2 = createElement("el2")

      const result = manager.register({ element: element1, callback: vi.fn() })
      manager.register({ element: element2, callback: vi.fn() })

      expect(result.getSnapshot().isRegistered).toBe(true)
      expect(manager.registeredElements.size).toBe(2)
      expect(manager.registeredElements.get(element1)?.id).toMatch(/^foresight-\d+$/)
      expect(manager.registeredElements.get(element1)?.id).not.toBe(
        manager.registeredElements.get(element2)?.id
      )
    })

    it("derives a name unless one is given", () => {
      const manager = ForesightManager.instance
      const unnamed = createElement("my-button")
      const named = createElement("other")

      manager.register({ element: unnamed, callback: vi.fn() })
      manager.register({ element: named, callback: vi.fn(), name: "Custom Name" })

      expect(manager.registeredElements.get(unnamed)?.name).toBe("#my-button")
      expect(manager.registeredElements.get(named)?.name).toBe("Custom Name")
    })

    it("stores meta", () => {
      const meta = { route: "/dashboard", priority: 1 }
      const { state } = setup({ meta })

      expect(state().meta).toEqual(meta)
    })

    it.each([
      [15, { top: 15, left: 15, right: 15, bottom: 15 }],
      [
        { top: 10, left: 20, right: 30, bottom: 40 },
        { top: 10, left: 20, right: 30, bottom: 40 },
      ],
    ])("normalizes hitSlop %o", (hitSlop, expected) => {
      const { state } = setup({ hitSlop })

      expect(state().hitSlop).toEqual(expected)
    })

    it("emits elementRegistered", () => {
      const manager = ForesightManager.instance
      const listener = vi.fn()

      manager.on("elementRegistered", listener)
      manager.register({ element: createElement(), callback: vi.fn(), name: "test" })

      expect(listener).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          type: "elementRegistered",
          state: expect.objectContaining({ name: "test" }),
        })
      )
    })
  })

  describe("Unregistration", () => {
    it("unregisters an element and emits elementUnregistered with the reason", () => {
      const { manager, element, state } = setup()
      const listener = vi.fn()

      manager.on("elementUnregistered", listener)
      manager.unregister(element, "apiCall")

      expect(manager.registeredElements.has(element)).toBe(false)
      expect(state().isRegistered).toBe(false)
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "elementUnregistered",
          unregisterReason: "apiCall",
          wasLastRegisteredElement: true,
        })
      )
    })

    it("ignores elements that are not registered", () => {
      const manager = ForesightManager.instance

      expect(() => manager.unregister(createElement())).not.toThrow()
    })

    it("unregisters through any result of an element that was registered again to update it", () => {
      const { manager, element, result } = setup({ name: "v1" })
      manager.register({ element, callback: vi.fn(), name: "v2" })

      result.unregister()

      expect(manager.registeredElements.has(element)).toBe(false)
    })

    it("a stale result does not unregister a later registration of the same element", () => {
      const { manager, element, result: stale } = setup()
      manager.unregister(element)
      manager.register({ element, callback: vi.fn() })

      stale.unregister()

      expect(manager.registeredElements.has(element)).toBe(true)
    })

    it("removes the element from registeredElements before notifying subscribers", () => {
      const { manager, element, result } = setup()
      let registeredInSubscriber: boolean | undefined

      result.subscribe(() => {
        registeredInSubscriber = manager.registeredElements.has(element)
        if (!result.getSnapshot().isRegistered) {
          manager.register({ element, callback: vi.fn(), name: "re-registered" })
        }
      })

      manager.unregister(element)

      expect(registeredInSubscriber).toBe(false)
      expect(manager.registeredElements.get(element)).toMatchObject({
        isRegistered: true,
        name: "re-registered",
      })
    })
  })

  describe("Data attributes", () => {
    it("does not touch the DOM when disabled globally", async () => {
      ForesightManager.instance.setSettings({ setDataAttributes: false })
      const { element } = setup()

      await hover(element)
      await settle()

      expect(element.getAttributeNames()).toEqual(["id"])
    })

    it("mirrors state onto data-* attributes by default", async () => {
      const { element } = setup()

      expect(element.hasAttribute("data-foresight-active")).toBe(true)
      expect(element.getAttribute("data-foresight-status")).toBe("idle")

      await hover(element)
      await settle()

      expect(element.getAttribute("data-foresight-status")).toBe("succeeded")
      expect(element.hasAttribute("data-foresight-active")).toBe(false)
    })

    it("removes all data-* attributes on unregister", async () => {
      const { manager, element } = setup()
      await hover(element)
      await settle()

      manager.unregister(element)

      expect(element.getAttributeNames()).toEqual(["id"])
    })

    it("applies and removes attributes on all elements when toggled at runtime", async () => {
      const { manager, element } = setup()
      await hover(element)
      await settle()

      manager.setSettings({ setDataAttributes: false })
      expect(element.hasAttribute("data-foresight-status")).toBe(false)

      manager.setSettings({ setDataAttributes: true })
      expect(element.getAttribute("data-foresight-status")).toBe("succeeded")
    })
  })

  describe("Event listeners", () => {
    it("removes listeners through the returned function", () => {
      const manager = ForesightManager.instance
      const listener = vi.fn()

      const off = manager.on("elementRegistered", listener)
      manager.register({ element: createElement("e1"), callback: vi.fn() })
      off()
      manager.register({ element: createElement("e2"), callback: vi.fn() })

      expect(listener).toHaveBeenCalledTimes(1)
    })

    it("removes listeners through an AbortSignal", () => {
      const manager = ForesightManager.instance
      const listener = vi.fn()
      const lateListener = vi.fn()
      const controller = new AbortController()

      manager.on("elementRegistered", listener, { signal: controller.signal })
      manager.register({ element: createElement("e1"), callback: vi.fn() })
      controller.abort()
      manager.on("elementRegistered", lateListener, { signal: controller.signal })
      manager.register({ element: createElement("e2"), callback: vi.fn() })

      expect(listener).toHaveBeenCalledTimes(1)
      expect(lateListener).not.toHaveBeenCalled()
    })

    it("keeps calling other listeners when one throws", () => {
      const manager = ForesightManager.instance
      vi.spyOn(console, "error").mockImplementation(() => {})
      const normalListener = vi.fn()

      manager.on("elementRegistered", () => {
        throw new Error("Listener error")
      })
      manager.on("elementRegistered", normalListener)
      manager.register({ element: createElement(), callback: vi.fn() })

      expect(normalListener).toHaveBeenCalledTimes(1)
    })
  })

  describe("Callbacks", () => {
    it("emits callbackInvoked and callbackCompleted with the hit type", async () => {
      const { manager, element, callback } = setup()
      const invoked = vi.fn()
      const completed = vi.fn()
      manager.on("callbackInvoked", invoked)
      manager.on("callbackCompleted", completed)

      await hover(element)
      await settle()

      const hitType = { kind: "mouse", subType: "trajectory" }
      expect(callback).toHaveBeenCalledWith(expect.objectContaining({ status: "running" }), {
        hitType,
      })
      expect(invoked).toHaveBeenCalledWith(expect.objectContaining({ hitType }))
      expect(completed).toHaveBeenCalledWith(
        expect.objectContaining({ hitType, status: "succeeded", error: null })
      )
    })

    it("reports a hover hit when mouse prediction is off", async () => {
      ForesightManager.instance.setSettings({ enableMousePrediction: false })
      const { element, callback } = setup()

      await hover(element)

      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "mouse", subType: "hover" })
    })

    it("reports callback errors and still reactivates", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      const { manager, element, state } = setup({
        reactivateAfter: 1000,
        callback: () => {
          throw new Error("callback failed")
        },
      })
      const completed = vi.fn()
      manager.on("callbackCompleted", completed)

      await hover(element)
      await settle()

      expect(completed).toHaveBeenCalledWith(
        expect.objectContaining({ status: "failed", error: "callback failed" })
      )
      expectStatus(state(), "failed", false)
      expect(state().error).toBe("callback failed")

      await vi.advanceTimersByTimeAsync(1000)
      expectStatus(state(), "idle", true)
    })
  })

  describe("Lifecycle", () => {
    it("register → predict → complete → reactivate", async () => {
      const { callback, resolve } = deferredCallback()
      const { element, state } = setup({ callback, reactivateAfter: 1000 })

      expectStatus(state(), "idle", true)

      await hover(element)
      expectStatus(state(), "running", false)

      await vi.advanceTimersByTimeAsync(5000)
      expectStatus(state(), "running", false)

      resolve()
      await vi.advanceTimersByTimeAsync(0)
      expectStatus(state(), "succeeded", false)

      await vi.advanceTimersByTimeAsync(1000)
      expectStatus(state(), "idle", true)
    })

    it("runs multiple cycles via timed reactivation", async () => {
      const { element, callback, state } = setup({ reactivateAfter: 500 })

      await hover(element)
      await vi.advanceTimersByTimeAsync(500)
      await hover(element)
      await vi.advanceTimersByTimeAsync(500)

      expect(callback).toHaveBeenCalledTimes(2)
      expect(state().hitCount).toBe(2)
    })

    it("does not reactivate when reactivateAfter is Infinity", async () => {
      const { element, state } = setup()

      await hover(element)
      await vi.advanceTimersByTimeAsync(100_000)

      expect(state().isActive).toBe(false)
    })

    it("does not fire again while the callback runs or before reactivation", async () => {
      const { callback, resolve } = deferredCallback()
      const { element } = setup({ callback, reactivateAfter: 5000 })

      await hover(element)
      await hover(element)
      resolve()
      await settle()
      await hover(element)
      expect(callback).toHaveBeenCalledTimes(1)

      await vi.advanceTimersByTimeAsync(5000)
      await hover(element)
      expect(callback).toHaveBeenCalledTimes(2)
    })

    it("reactivates manually", async () => {
      const { manager, element, callback, state } = setup()
      await hover(element)
      await settle()

      manager.reactivate(element)
      expectStatus(state(), "idle", true)

      await hover(element)
      expect(callback).toHaveBeenCalledTimes(2)
    })

    it("ignores reactivate for elements that are not registered", () => {
      const manager = ForesightManager.instance

      expect(() => manager.reactivate(createElement())).not.toThrow()
    })

    it("ignores reactivate while the callback runs", async () => {
      const { callback, resolve } = deferredCallback()
      const { manager, element, state } = setup({ callback })
      await hover(element)

      manager.reactivate(element)
      expectStatus(state(), "running", false)

      resolve()
      await settle()
      expectStatus(state(), "succeeded", false)
    })

    it("resets all flags when unregistered mid-callback and leaves no attributes", async () => {
      const { callback, resolve } = deferredCallback()
      const { manager, element, state } = setup({ callback })

      await hover(element)
      manager.unregister(element)
      expect(state()).toMatchObject({
        status: "idle",
        isRegistered: false,
        isActive: false,
      })

      resolve()
      await settle()
      expect(element.getAttributeNames()).toEqual(["id"])
    })

    it("does not reactivate a re-registration when an old callback completes", async () => {
      const { callback, resolve } = deferredCallback()
      const { manager, element } = setup({ callback, reactivateAfter: 1000 })

      await hover(element)
      manager.unregister(element)
      const next = manager.register({ element, callback: vi.fn() })
      await hover(element)
      await settle()
      expect(next.getSnapshot().isActive).toBe(false)

      resolve()
      await vi.advanceTimersByTimeAsync(1000)

      expect(next.getSnapshot().isActive).toBe(false)
    })

    it("tracks the active element count", async () => {
      const manager = ForesightManager.instance
      const first = createElement("first")
      manager.register({ element: first, callback: vi.fn() })
      manager.register({ element: createElement("other", rectAt(700)), callback: vi.fn() })
      expect(countActive(manager)).toBe(2)

      await hover(first)
      await settle()

      expect(countActive(manager)).toBe(1)
    })
  })

  describe("Viewport", () => {
    it("only predicts elements inside the viewport", async () => {
      const { element, callback, state } = setup()
      await settle()

      reportPosition(element, rectAt(), false)
      expect(state().isIntersectingWithViewport).toBe(false)
      await hover(element)
      expect(callback).not.toHaveBeenCalled()

      reportPosition(element, rectAt(), true)
      await hover(element)
      expect(callback).toHaveBeenCalled()
    })
  })

  describe("Position changes", () => {
    it.each([true, false])(
      "does not predict from an unknown cursor before the first pointermove (enableScrollPrediction: %s)",
      async enableScrollPrediction => {
        const manager = ForesightManager.instance
        manager.setSettings({ enableScrollPrediction })
        const element = createElement("corner", rectAt(0, 0))
        const callback = vi.fn<ForesightCallback>()
        manager.register({ element, callback })
        await settle()

        reportPosition(element, rectAt(0, -20))
        await settle()

        expect(callback).not.toHaveBeenCalled()
      }
    )

    it("hovers an element that scrolls under a stationary cursor", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableScrollPrediction: false })
      const element = createElement("below", rectAt(100, 500))
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element, callback })
      await settle()
      pointerMove(150, 150)

      reportPosition(element, rectAt(100, 100))
      await settle()

      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "mouse", subType: "hover" })
    })
  })

  describe("Settings", () => {
    it("clamps numeric settings to valid ranges", () => {
      const manager = ForesightManager.instance
      manager.setSettings({
        trajectoryPredictionTime: 500,
        scrollMargin: 1,
      })

      expect(manager.getSnapshot().settings).toMatchObject({
        trajectoryPredictionTime: 200,
        scrollMargin: 30,
      })
    })

    it("alters settings and emits managerSettingsChanged", () => {
      const manager = ForesightManager.instance
      const listener = vi.fn()

      manager.on("managerSettingsChanged", listener)
      manager.setSettings({ trajectoryPredictionTime: 100, minimumConnectionType: "4g" })

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          updatedSettings: [
            expect.objectContaining({ setting: "trajectoryPredictionTime", newValue: 100 }),
            { setting: "minimumConnectionType", oldValue: "3g", newValue: "4g" },
          ],
        })
      )
    })

    it("does not emit when nothing changed", () => {
      const manager = ForesightManager.instance
      manager.setSettings({ trajectoryPredictionTime: 120 })
      const listener = vi.fn()

      manager.on("managerSettingsChanged", listener)
      manager.setSettings({ trajectoryPredictionTime: 120 })

      expect(listener).not.toHaveBeenCalled()
    })

    it("normalizes defaultHitSlop", () => {
      const manager = ForesightManager.instance

      manager.setSettings({ defaultHitSlop: 50 })

      expect(manager.getSnapshot().settings.defaultHitSlop).toEqual({
        top: 50,
        left: 50,
        right: 50,
        bottom: 50,
      })
    })

    it("applies a new defaultHitSlop to elements without their own hitSlop", () => {
      const { manager, state } = setup()
      const own = setup({ hitSlop: 10 })

      manager.setSettings({ defaultHitSlop: 50 })

      expect(state().hitSlop).toEqual({ top: 50, left: 50, right: 50, bottom: 50 })
      expect(own.state().hitSlop).toEqual({ top: 10, left: 10, right: 10, bottom: 10 })
    })

    it("leaves earlier snapshots untouched when settings change", () => {
      const manager = ForesightManager.instance
      const before = manager.getSnapshot()

      manager.setSettings({ tabOffset: 5 })

      expect(before.settings.tabOffset).not.toBe(5)
      expect(manager.getSnapshot().settings.tabOffset).toBe(5)
    })

    it("returns the same snapshot until something in it changes", () => {
      const manager = ForesightManager.instance
      const snapshot = manager.getSnapshot()

      expect(manager.getSnapshot()).toBe(snapshot)

      manager.setSettings({ tabOffset: 5 })

      expect(manager.getSnapshot()).not.toBe(snapshot)
      expect(manager.getSnapshot().settings.tabOffset).toBe(5)
    })
  })

  describe("Lazy desktop predictor", () => {
    const mockDesktopModule = (load: () => void) => {
      vi.doMock("../predictors/DesktopPredictor", async importOriginal => {
        load()

        return await importOriginal()
      })
    }

    afterEach(() => {
      vi.doUnmock("../predictors/DesktopPredictor")
      device.userUsesTouchDevice.mockReturnValue(false)
    })

    it("only loads on touch devices once a mouse is used", async () => {
      const load = vi.fn()
      mockDesktopModule(load)
      device.userUsesTouchDevice.mockReturnValue(true)
      const { element, callback } = setup()
      await settle()
      pointerMove(10, 10, "touch")
      await settle()
      expect(load).not.toHaveBeenCalled()

      pointerMove(10, 10, "mouse")
      await settle()
      expect(load).toHaveBeenCalledOnce()

      await hover(element)
      expect(callback).toHaveBeenCalledOnce()
    })

    it("starts loading before an element is registered", async () => {
      const load = vi.fn()
      mockDesktopModule(load)
      ForesightManager.initialize()
      await settle()

      expect(load).toHaveBeenCalledOnce()
    })

    it("hits an element the pointer came to rest on while loading", async () => {
      const { callback } = setup()
      pointerMove(150, 150)
      expect(callback).not.toHaveBeenCalled()

      await settle()
      vi.advanceTimersToNextFrame()

      expect(callback).toHaveBeenCalledOnce()
    })

    it("does not start when the device switches to touch while loading", async () => {
      setup()
      pointerMove(10, 10, "touch")
      await settle()

      expect(positionObservers.size).toBe(0)
    })

    it("starts one predictor when prediction restarts while loading", async () => {
      const { manager, element } = setup()
      manager.unregister(element)
      manager.register({ element, callback: vi.fn() })
      await settle()

      expect(positionObservers.size).toBe(1)
    })

    it("retries on pointermove after a failed load", async () => {
      const load = vi.fn().mockImplementationOnce(() => {
        throw new Error("offline")
      })
      mockDesktopModule(load)
      const { element, callback } = setup()
      await settle()

      await hover(element)
      await settle()
      expect(load).toHaveBeenCalledOnce()
      expect(callback).not.toHaveBeenCalled()

      await vi.advanceTimersByTimeAsync(5000)
      await hover(element)
      await settle()
      vi.advanceTimersToNextFrame()

      expect(load).toHaveBeenCalledTimes(2)
      expect(callback).toHaveBeenCalledOnce()
    })
  })

  describe("Predictor lifecycle", () => {
    it("stops observing positions after teardown", async () => {
      const { manager, element } = setup()

      manager.unregister(element)
      await settle()

      expect(positionObservers.size).toBe(0)
    })

    it("only keeps the latest device strategy predictor", async () => {
      const { element, callback } = setup()
      await settle()

      pointerMove(-999, -999, "touch")
      pointerMove(-999, -999, "mouse")
      await settle()

      element.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch" }))
      expect(callback).not.toHaveBeenCalled()
    })

    it("keeps the desktop predictor alive when switching between mouse and pen", async () => {
      const { manager } = setup()
      await settle()

      const initialObserver = [...positionObservers][0]
      const strategyListener = vi.fn(() => manager.getSnapshot().currentDeviceStrategy)
      manager.on("deviceStrategyChanged", strategyListener)

      pointerMove(10, 10, "pen")
      await settle()

      expect(strategyListener).toHaveBeenCalledWith(
        expect.objectContaining({ oldStrategy: "mouse", newStrategy: "pen" })
      )
      expect(strategyListener).toHaveReturnedWith("pen")
      expect([...positionObservers][0]).toBe(initialObserver)
    })

    it("does not schedule animation frames for pointermove on touch devices", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ touchDeviceStrategy: "onTouchStart" })
      manager.register({ element: createElement(), callback: vi.fn() })
      await settle()

      pointerMove(10, 10, "touch")
      await settle()

      const rafSpy = vi.spyOn(globalThis, "requestAnimationFrame")
      pointerMove(20, 20, "touch")

      expect(rafSpy).not.toHaveBeenCalled()
      rafSpy.mockRestore()
    })

    it("triggers onTouchStart for SVG elements", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ touchDeviceStrategy: "onTouchStart" })
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
      document.body.appendChild(svg)
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element: svg, callback })
      await settle()

      pointerMove(0, 0, "touch")
      svg.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch" }))

      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "touch" })
    })

    it("does not predict tab focus before the user presses Tab", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableTabPrediction: true })
      const first = createElement("first")
      const second = createElement("second")
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element: second, callback })
      await settle()

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }))
      first.focus()
      pointerMove(0, 0)
      await settle()

      expect(callback).not.toHaveBeenCalled()

      await tabTo(second)

      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "tab", subType: "forwards" })
    })

    it("predicts reverse tab direction on the very first Shift+Tab press", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableTabPrediction: true })
      const first = createElement("first")
      const second = createElement("second")
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element: first, callback })
      manager.register({ element: second, callback: vi.fn() })

      await tabTo(second, true)

      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "tab", subType: "reverse" })
    })

    it("predicts tab focus, also after the manager went idle", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableTabPrediction: true })
      const first = createElement("first")
      manager.register({ element: first, callback: vi.fn() })
      await settle()
      manager.unregister(first)

      const callback = vi.fn<ForesightCallback>()
      const second = createElement("second")
      manager.register({ element: second, callback })
      await tabTo(second)

      expect(callback.mock.calls[0]?.[1].hitType).toEqual({ kind: "tab", subType: "forwards" })
    })

    it("does not predict tab focus when tab prediction is disabled mid-load", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableTabPrediction: true })
      const element = createElement("target")
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element, callback })
      await settle()

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }))
      element.focus()
      manager.setSettings({ enableTabPrediction: false })
      await settle()

      expect(callback).not.toHaveBeenCalled()
    })

    it("does not predict tab focus when the desktop predictor stops mid-load", async () => {
      const manager = ForesightManager.instance
      manager.setSettings({ enableTabPrediction: true })
      const element = createElement("target")
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element, callback })
      await settle()

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }))
      element.focus()
      manager.unregister(element)
      await settle()

      expect(callback).not.toHaveBeenCalled()
    })

    it("disconnects the previous touch predictor when the strategy changes", async () => {
      const intersectionObservers = new Set<object>()
      vi.stubGlobal(
        "IntersectionObserver",
        class {
          constructor() {
            intersectionObservers.add(this)
          }
          observe() {}
          unobserve() {}
          disconnect() {
            intersectionObservers.delete(this)
          }
        }
      )
      device.userUsesTouchDevice.mockReturnValueOnce(true)
      const manager = ForesightManager.instance
      const [first, second] = createNodeList(2)
      const callback = vi.fn<ForesightCallback>()
      manager.register({ element: first!, callback })
      manager.register({ element: second!, callback })
      await settle()

      first!.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch" }))
      expect(callback).toHaveBeenCalledTimes(1)

      manager.setSettings({ touchDeviceStrategy: "viewport" })
      second!.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch" }))
      expect(callback).toHaveBeenCalledTimes(1)
      expect(intersectionObservers.size).toBe(1)

      manager.setSettings({ touchDeviceStrategy: "none" })
      expect(intersectionObservers.size).toBe(0)
    })
  })

  describe("Pointer trajectory", () => {
    it("fires a trajectory hit for an element the pointer is moving towards", async () => {
      const { manager } = setup()
      const listener = vi.fn()
      manager.on("callbackInvoked", listener)
      await settle()

      pointerMove(0, 150, "mouse", 1000)
      expect(listener).not.toHaveBeenCalled()

      pointerMove(40, 150, "mouse", 1016)
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ hitType: { kind: "mouse", subType: "trajectory" } })
      )
    })
  })

  describe("NodeList", () => {
    it("registers every element and returns a result per element", () => {
      const manager = ForesightManager.instance
      const listener = vi.fn()
      manager.on("elementRegistered", listener)

      const results = manager.register({
        element: createNodeList(3),
        callback: vi.fn(),
        hitSlop: 20,
      })

      expect(results).toHaveLength(3)
      const states = results.map(result => result.getSnapshot())
      expect(new Set(states.map(state => state.id)).size).toBe(3)
      expect(states.every(state => state.isRegistered)).toBe(true)
      expect(states[0]?.hitSlop).toEqual({ top: 20, left: 20, right: 20, bottom: 20 })
      expect(listener).toHaveBeenCalledTimes(3)
    })

    it("handles an empty NodeList", () => {
      const manager = ForesightManager.instance

      const results = manager.register({
        element: document.querySelectorAll(".nonexistent"),
        callback: vi.fn(),
      })

      expect(results).toHaveLength(0)
      expect(manager.registeredElements.size).toBe(0)
    })

    it("calls the shared callback with the state of the element that was hit", async () => {
      const manager = ForesightManager.instance
      const nodeList = createNodeList(2)
      const callback = vi.fn<ForesightCallback>()
      const [first] = manager.register({ element: nodeList, callback })

      await hover(nodeList[0]!)

      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback.mock.calls[0]?.[0].id).toBe(first?.getSnapshot().id)
    })

    it("unregisters every element", () => {
      const manager = ForesightManager.instance
      const nodeList = createNodeList(3)
      const listener = vi.fn()
      manager.register({ element: nodeList, callback: vi.fn() })
      manager.on("elementUnregistered", listener)

      manager.unregister(nodeList)

      expect(manager.registeredElements.size).toBe(0)
      expect(listener).toHaveBeenCalledTimes(3)
    })

    it("reactivates every element", async () => {
      const manager = ForesightManager.instance
      const nodeList = createNodeList(2)
      manager.register({ element: nodeList, callback: vi.fn() })
      for (const element of nodeList) {
        await hover(element)
      }
      await settle()
      expect(countActive(manager)).toBe(0)

      manager.reactivate(nodeList)

      expect(countActive(manager)).toBe(2)
    })
  })

  describe("State channel (subscribe / getSnapshot / subscribeToElement)", () => {
    it("returns the current state from getSnapshot", () => {
      const { result } = setup({ name: "snap-test" })

      expect(result.getSnapshot()).toMatchObject({
        name: "snap-test",
        isRegistered: true,
        isActive: true,
        status: "idle",
      })
    })

    it("notifies subscribers until they unsubscribe", async () => {
      const { manager, element, result } = setup()
      const viaResult = vi.fn()
      const viaManager = vi.fn()
      const unsubscribeResult = result.subscribe(viaResult)
      const unsubscribeManager = manager.subscribeToElement(element, viaManager)

      await hover(element)
      expect(viaResult).toHaveBeenCalled()
      expect(viaManager).toHaveBeenCalled()

      unsubscribeResult()
      unsubscribeManager?.()
      viaResult.mockClear()
      viaManager.mockClear()
      await settle()
      manager.reactivate(element)

      expect(viaResult).not.toHaveBeenCalled()
      expect(viaManager).not.toHaveBeenCalled()
    })

    it("lets listeners read the new state", async () => {
      const { manager, element } = setup()
      let captured: ForesightElementState | undefined
      manager.subscribeToElement(element, () => {
        captured = manager.registeredElements.get(element)
      })

      await hover(element)

      expect(captured?.status).toBe("succeeded")
    })

    it("reflects changes made while unsubscribed", async () => {
      const { element, result } = setup()
      result.subscribe(vi.fn())()

      await hover(element)
      await settle()

      expect(result.getSnapshot()).toMatchObject({
        status: "succeeded",
        isActive: false,
      })
    })

    it("shares state between results of re-registrations", () => {
      const { manager, element, result } = setup()

      const next = manager.register({ element, callback: vi.fn() })

      expect(next.getSnapshot()).toBe(result.getSnapshot())
    })

    it("returns undefined from subscribeToElement for unregistered elements", () => {
      const { manager, element } = setup()

      manager.unregister(element)

      expect(manager.subscribeToElement(element, vi.fn())).toBeUndefined()
    })
  })

  describe("Bounds channel (getElementBounds / subscribeToElementBounds)", () => {
    it("notifies only bounds subscribers on a rect-only update", async () => {
      const { manager, element, result } = setup()
      await settle()
      const stateListener = vi.fn()
      const boundsListener = vi.fn()
      result.subscribe(stateListener)
      manager.subscribeToElementBounds(element, boundsListener)
      const snapshotBefore = result.getSnapshot()

      reportPosition(element, rectAt(300, 300))

      expect(boundsListener).toHaveBeenCalledTimes(1)
      expect(stateListener).not.toHaveBeenCalled()
      expect(result.getSnapshot()).toBe(snapshotBefore)
      expect(manager.getElementBounds(element)?.originalRect.top).toBe(300)
    })

    it("notifies only state subscribers on a logical change", async () => {
      const { manager, element, result } = setup()
      await settle()
      const stateListener = vi.fn()
      const boundsListener = vi.fn()
      result.subscribe(stateListener)
      manager.subscribeToElementBounds(element, boundsListener)
      const boundsBefore = manager.getElementBounds(element)

      await hover(element)
      await settle()

      expect(stateListener).toHaveBeenCalled()
      expect(boundsListener).not.toHaveBeenCalled()
      expect(manager.getElementBounds(element)).toBe(boundsBefore)
    })

    it("does not notify when the rect is unchanged", async () => {
      const { manager, element } = setup()
      await settle()
      const boundsListener = vi.fn()
      manager.subscribeToElementBounds(element, boundsListener)
      const boundsBefore = manager.getElementBounds(element)

      reportPosition(element, rectAt())

      expect(boundsListener).not.toHaveBeenCalled()
      expect(manager.getElementBounds(element)).toBe(boundsBefore)
    })

    it("defers measuring until after the registering task", async () => {
      const manager = ForesightManager.instance
      const elements = [createElement(), createElement()]
      const reads = elements.map(element => vi.spyOn(element, "getBoundingClientRect"))
      const results = elements.map(element => manager.register({ element, callback: vi.fn() }))

      expect(reads.every(read => read.mock.calls.length === 0)).toBe(true)
      expect(results[0].getSnapshot().isIntersectingWithViewport).toBe(false)

      await Promise.resolve()

      expect(reads.every(read => read.mock.calls.length === 1)).toBe(true)
      expect(results[0].getSnapshot().isIntersectingWithViewport).toBe(true)
      expect(manager.getElementBounds(elements[0])?.originalRect.top).toBe(100)
    })

    it("updates bounds before state on a hitSlop change", () => {
      const { manager, element, result } = setup({ hitSlop: 10 })
      const order: string[] = []
      let expandedTop: number | undefined
      manager.subscribeToElementBounds(element, () => order.push("bounds"))
      result.subscribe(() => {
        order.push("state")
        expandedTop = manager.getElementBounds(element)?.expandedRect.top
      })

      result.setOptions(prev => ({ ...prev, hitSlop: 50 }))

      expect(order).toEqual(["bounds", "state"])
      expect(expandedTop).toBe(50)
    })

    it("supports manager-level bounds subscriptions and clears them on unregister", async () => {
      const { manager, element } = setup()
      await settle()
      const boundsListener = vi.fn()
      manager.subscribeToElementBounds(element, boundsListener)

      reportPosition(element, rectAt(300, 300))
      expect(boundsListener).toHaveBeenCalledTimes(1)
      expect(manager.getElementBounds(element)?.originalRect.top).toBe(300)

      manager.unregister(element)
      expect(boundsListener).toHaveBeenCalledTimes(1)
      expect(manager.subscribeToElementBounds(element, vi.fn())).toBeUndefined()
      expect(manager.getElementBounds(element)).toBeUndefined()
    })
  })

  describe("setOptions", () => {
    it("updates name, meta and reactivateAfter via functional updater and notifies subscribers", () => {
      const { result, state } = setup({
        name: "old",
        meta: { route: "/a" },
        reactivateAfter: 5000,
      })
      const listener = vi.fn()
      result.subscribe(listener)

      result.setOptions(prev => ({
        ...prev,
        name: "new",
        meta: { route: "/b" },
        reactivateAfter: 1000,
      }))

      expect(state()).toMatchObject({ name: "new", meta: { route: "/b" }, reactivateAfter: 1000 })
      expect(listener).toHaveBeenCalled()
    })

    it("swaps the callback", async () => {
      const { element, callback, result } = setup()
      const next = vi.fn()

      result.setOptions(prev => ({ ...prev, callback: next }))
      await hover(element)

      expect(callback).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalledTimes(1)
    })

    it.each([
      [50, { top: 50, left: 50, right: 250, bottom: 250 }],
      [
        { top: 0, left: 20, right: 30, bottom: 40 },
        { top: 100, left: 80, right: 230, bottom: 240 },
      ],
    ])("updates hitSlop %o and recomputes expanded bounds", (hitSlop, expandedRect) => {
      const { manager, element, result } = setup({ hitSlop: 10 })

      result.setOptions(prev => ({ ...prev, hitSlop }))

      expect(manager.getElementBounds(element)?.expandedRect).toEqual(expandedRect)
    })

    it("keeps references and stays quiet when hitSlop is content-equal", () => {
      const { manager, element, result, state } = setup({ hitSlop: 10 })
      const listener = vi.fn()
      const boundsListener = vi.fn()
      result.subscribe(listener)
      manager.subscribeToElementBounds(element, boundsListener)
      const hitSlopBefore = state().hitSlop
      const boundsBefore = manager.getElementBounds(element)

      result.setOptions(prev => ({
        ...prev,
        hitSlop: { top: 10, left: 10, right: 10, bottom: 10 },
      }))

      expect(state().hitSlop).toBe(hitSlopBefore)
      expect(manager.getElementBounds(element)).toBe(boundsBefore)
      expect(listener).not.toHaveBeenCalled()
      expect(boundsListener).not.toHaveBeenCalled()
    })

    it("reschedules a pending reactivation when reactivateAfter changes", async () => {
      const { element, result, state } = setup({ reactivateAfter: 5000 })
      await hover(element)
      await settle()

      result.setOptions(prev => ({ ...prev, reactivateAfter: 500 }))
      await vi.advanceTimersByTimeAsync(500)

      expect(state().isActive).toBe(true)
    })

    it("cancels a pending reactivation when updated to Infinity", async () => {
      const { element, result, state } = setup({ reactivateAfter: 2000 })
      await hover(element)
      await settle()

      result.setOptions(prev => ({ ...prev, reactivateAfter: Infinity }))
      await vi.advanceTimersByTimeAsync(10_000)

      expect(state().isActive).toBe(false)
    })

    it("does not deactivate an element that has not fired", async () => {
      const { result, state } = setup({ reactivateAfter: 5000 })

      result.setOptions(prev => ({ ...prev, reactivateAfter: 100 }))
      await vi.advanceTimersByTimeAsync(200)

      expect(state().isActive).toBe(true)
    })

    it("schedules reactivation when updated from Infinity while predicted", async () => {
      const { element, result, state } = setup()
      await hover(element)
      await settle()

      result.setOptions(prev => ({ ...prev, reactivateAfter: 1000 }))
      await vi.advanceTimersByTimeAsync(1000)

      expectStatus(state(), "idle", true)
    })

    it("keeps a pending reactivation when reactivateAfter is unchanged", async () => {
      const { element, result, state } = setup({ reactivateAfter: 2000 })
      await hover(element)
      await settle()

      result.setOptions(prev => ({ ...prev, name: "updated-name" }))
      await vi.advanceTimersByTimeAsync(2000)

      expectStatus(state(), "idle", true)
    })

    it("resets omitted options to their registration defaults", () => {
      const { manager, result, state } = setup({
        name: "custom",
        meta: { a: 1 },
        hitSlop: 50,
        reactivateAfter: 1000,
        enabled: false,
      })

      result.setOptions({ callback: vi.fn() })

      expect(state()).toMatchObject({
        name: "#test-element",
        meta: {},
        hitSlop: manager.getSnapshot().settings.defaultHitSlop,
        reactivateAfter: Infinity,
        isEnabled: true,
        isActive: true,
      })
    })

    it("derives an omitted name once instead of on every setOptions", () => {
      const { result, state } = setup()
      const textContent = vi.spyOn(Node.prototype, "textContent", "get")

      result.setOptions({ callback: vi.fn() })
      result.setOptions({ callback: vi.fn() })

      expect(textContent).not.toHaveBeenCalled()
      expect(state().name).toBe("#test-element")
    })

    it("replaces options when the element is registered again, returning the same handle", () => {
      const { manager, element, result, state } = setup({ name: "custom", reactivateAfter: 1000 })

      const again = manager.register({ element, callback: vi.fn() })

      expect(again).toBe(result)
      expect(state()).toMatchObject({ name: "#test-element", reactivateAfter: Infinity })
    })

    it("does nothing through a stale handle", () => {
      const { manager, element, result: stale } = setup()
      manager.unregister(element)
      const next = manager.register({ element, callback: vi.fn(), name: "next" })

      stale.setOptions({ callback: vi.fn(), name: "stale" })

      expect(next.getSnapshot().name).toBe("next")
    })
  })

  describe("enabled option", () => {
    it("registers disabled elements as inactive and never fires them", async () => {
      const { manager, element, callback, state } = setup({ enabled: false })

      expect(manager.registeredElements.has(element)).toBe(true)
      expect(state()).toMatchObject({ isRegistered: true, isEnabled: false, isActive: false })

      await hover(element)
      expect(callback).not.toHaveBeenCalled()
    })

    it("toggles activity without re-registering", () => {
      const { manager, element, state } = setup({ enabled: false })

      manager.setElementEnabled(element, true)
      expect(state()).toMatchObject({ isEnabled: true, isActive: true })

      manager.setElementEnabled(element, false)
      expect(state()).toMatchObject({ isRegistered: true, isEnabled: false, isActive: false })
    })

    it("is a no-op when calling setElementEnabled on an unregistered element", () => {
      const manager = ForesightManager.instance

      expect(() => manager.setElementEnabled(createElement(), false)).not.toThrow()
    })

    it("tears down global listeners when the last active element is disabled", async () => {
      const { manager, element } = setup()
      expect(await isListening(manager)).toBe(true)

      manager.setElementEnabled(element, false)

      expect(await isListening(manager)).toBe(false)
    })

    it("never changes the status when toggling enabled", async () => {
      const { manager, element, state } = setup()
      await hover(element)
      await settle()

      manager.setElementEnabled(element, false)
      manager.setElementEnabled(element, true)

      expectStatus(state(), "succeeded", false)
      expect(await isListening(manager)).toBe(false)
    })

    it("starts listening when a disabled element is enabled", async () => {
      const { manager, element, state } = setup({ enabled: false })
      expect(await isListening(manager)).toBe(false)

      manager.setElementEnabled(element, true)

      expectStatus(state(), "idle", true)
      expect(await isListening(manager)).toBe(true)
    })

    it("lets a callback disabled mid-run finish and cool down while disabled", async () => {
      const { callback, resolve } = deferredCallback()
      const { manager, element, state } = setup({ callback, reactivateAfter: 1000 })
      await hover(element)

      manager.setElementEnabled(element, false)
      expectStatus(state(), "running", false)

      resolve()
      await settle()
      expectStatus(state(), "succeeded", false)

      await vi.advanceTimersByTimeAsync(1000)
      expectStatus(state(), "idle", false)

      manager.setElementEnabled(element, true)
      expectStatus(state(), "idle", true)
    })
  })

  describe("limited connection / data saver", () => {
    beforeEach(() => device.hasConnectionLimitations.mockReturnValue(true))
    afterEach(() => device.hasConnectionLimitations.mockReturnValue(false))

    it("reports isLimitedConnection on getSnapshot before any element is registered", () => {
      const manager = ForesightManager.instance
      expect(manager.getSnapshot().isLimitedConnection).toBe(true)
    })

    it("registers the element but keeps it inactive and never fires it", async () => {
      const { manager, element, callback, state } = setup()

      expect(manager.getSnapshot().isLimitedConnection).toBe(true)
      expect(state()).toMatchObject({ isRegistered: true, isEnabled: true, isActive: false })
      expect(countActive(manager)).toBe(0)

      await hover(element)
      expect(callback).not.toHaveBeenCalled()
    })

    it("stays inactive when enabled or reactivated", () => {
      const { manager, element, result, state } = setup({ enabled: false })

      result.setOptions(prev => ({ ...prev, enabled: true, name: "renamed" }))
      manager.reactivate(element)

      expect(state()).toMatchObject({ name: "renamed", isEnabled: true, isActive: false })
      expect(countActive(manager)).toBe(0)
    })

    it("re-evaluates registered elements when minimumConnectionType changes", async () => {
      const { manager, element, callback, state } = setup()

      device.hasConnectionLimitations.mockReturnValue(false)
      manager.setSettings({ minimumConnectionType: "2g" })
      expect(manager.getSnapshot().isLimitedConnection).toBe(false)
      expect(state().isActive).toBe(true)

      await hover(element)
      expect(callback).toHaveBeenCalledOnce()

      manager.reactivate(element)
      device.hasConnectionLimitations.mockReturnValue(true)
      manager.setSettings({ minimumConnectionType: "4g" })
      expect(manager.getSnapshot().isLimitedConnection).toBe(true)
      expect(state()).toMatchObject({ status: "idle", isActive: false })
      expect(await isListening(manager)).toBe(false)
    })
    it("re-evaluates registered elements when the connection changes", () => {
      const { manager, state } = setup()

      device.hasConnectionLimitations.mockReturnValue(false)
      device.connectionListeners.forEach(listener => listener())

      expect(manager.getSnapshot().isLimitedConnection).toBe(false)
      expect(state().isActive).toBe(true)
    })
  })

  describe("DOM disconnect / reconnect (KeepAlive, Teleport, re-parenting)", () => {
    const detach = async (element: Element) => {
      element.remove()
      await settle()
    }

    const reattach = async (element: Element) => {
      document.body.appendChild(element)
      await settle()
    }

    it("parks a detached element without unregistering it, and resumes it on reconnect", async () => {
      const { manager, element, callback, state } = setup()
      const onUnregister = vi.fn()
      manager.on("elementUnregistered", onUnregister)

      await detach(element)
      expect(state()).toMatchObject({ lifecycle: "parked", isActive: false })
      expect(countParked(manager)).toBe(1)
      expect(onUnregister).not.toHaveBeenCalled()
      expect(await isListening(manager)).toBe(false)

      await reattach(element)
      expect(state()).toMatchObject({ lifecycle: "attached", isActive: true })
      expect(await isListening(manager)).toBe(true)
      expect(countParked(manager)).toBe(0)

      await hover(element)
      expect(callback).toHaveBeenCalled()
    })

    it("attaches an element registered detached and inserted into a shadow root in the same task", async () => {
      const host = document.createElement("div")
      const shadow = host.attachShadow({ mode: "open" })
      document.body.appendChild(host)
      await settle()
      const element = document.createElement("a")
      const result = ForesightManager.instance.register({ element, callback: vi.fn() })

      shadow.appendChild(element)
      await settle()

      expect(result.getSnapshot()).toMatchObject({ lifecycle: "attached", isActive: true })
    })

    it("can be unregistered while parked", async () => {
      const { manager, element, result } = setup()
      await detach(element)

      result.unregister()

      expect(manager.registeredElements.has(element)).toBe(false)
      expect(countParked(manager)).toBe(0)
    })

    it("finishes a callback parked mid-run and cools down while detached", async () => {
      const { callback, resolve } = deferredCallback()
      const { element, state } = setup({ callback, reactivateAfter: 1000 })

      await hover(element)
      await detach(element)
      expect(state()).toMatchObject({ status: "running", lifecycle: "parked" })

      resolve()
      await settle()
      expectStatus(state(), "succeeded", false)

      await vi.advanceTimersByTimeAsync(1000)
      expectStatus(state(), "idle", false)

      await reattach(element)
      expectStatus(state(), "idle", true)
    })

    it("stays inactive on reconnect when disabled", async () => {
      const { element, state } = setup({ enabled: false })

      await detach(element)
      await reattach(element)

      expect(state()).toMatchObject({ isEnabled: false, isActive: false })
    })

    it("does not reactivate a fired element on reconnect", async () => {
      const { element, state } = setup()
      await hover(element)
      await settle()

      await detach(element)
      await reattach(element)

      expectStatus(state(), "succeeded", false)
    })

    it("parks elements while nothing is active", async () => {
      const { element, state } = setup({ enabled: false })

      await detach(element)

      expect(state().lifecycle).toBe("parked")
    })

    it("keeps the cooldown running while detached", async () => {
      const { element, state } = setup({ reactivateAfter: 5000 })
      await hover(element)
      await settle()

      await detach(element)
      await vi.advanceTimersByTimeAsync(5000)
      expect(state()).toMatchObject({ status: "idle", lifecycle: "parked", isActive: false })

      await reattach(element)
      expectStatus(state(), "idle", true)
    })

    it("goes idle but never fires an element detached during its cooldown", async () => {
      const { element, callback, state } = setup({ reactivateAfter: 1000 })
      await hover(element)
      await settle()

      await detach(element)
      await vi.advanceTimersByTimeAsync(1000)
      await hover(element)

      expect(callback).toHaveBeenCalledTimes(1)
      expectStatus(state(), "idle", false)
    })

    it("parks an element that is registered while detached and activates it on attach", async () => {
      const manager = ForesightManager.instance
      const element = document.createElement("button")
      element.getBoundingClientRect = () => rectAt()
      element.getClientRects = () => ({ length: 1 }) as DOMRectList

      const result = manager.register({ element, callback: vi.fn() })
      expect(result.getSnapshot()).toMatchObject({
        lifecycle: "parked",
        isActive: false,
      })

      await reattach(element)
      expect(result.getSnapshot()).toMatchObject({
        lifecycle: "attached",
        isActive: true,
      })
    })
  })
})
