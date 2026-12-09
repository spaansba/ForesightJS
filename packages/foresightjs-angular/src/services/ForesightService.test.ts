import type { NgZone } from "@angular/core"
import { beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { createUnregisteredSnapshot } from "js.foresight"
import {
  addEventListenerSpy,
  mockState,
  registerSpy,
  setOptionsSpy,
  unregisterSpy,
  HOVER_CONTEXT,
} from "../tests/setup"
import { createInContext } from "../tests/helpers"
import { ForesightService } from "./ForesightService"

const createService = () => createInContext(() => new ForesightService())
const createServiceWithZone = (zone: Partial<Pick<NgZone, "run" | "runOutsideAngular">>) =>
  createInContext(() => new ForesightService(), {
    zone: {
      run: fn => fn(),
      runOutsideAngular: fn => fn(),
      ...zone,
    },
  })

beforeEach(() => {
  addEventListenerSpy.mockClear()
  registerSpy.mockClear()
  setOptionsSpy.mockClear()
  unregisterSpy.mockClear()
  mockState.listeners = []
  mockState.lastCallbackWrapper = null
  mockState.currentSnapshot = null
})

describe("ForesightService", () => {
  it("registers and unregisters an element", () => {
    const service = createService()
    const element = document.createElement("button")
    const registration = service.register(element, { callback: vi.fn(), name: "service" })

    expect(registerSpy).toHaveBeenCalledTimes(1)
    expect(registerSpy.mock.calls[0][0].element).toBe(element)
    expect(registration.state().isRegistered).toBe(true)

    registration.unregister()

    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("updates the state signal when the manager publishes a new snapshot", () => {
    const service = createService()
    const registration = service.register(document.createElement("button"), { callback: vi.fn() })

    mockState.currentSnapshot = {
      ...createUnregisteredSnapshot(),
      isRegistered: true,
      status: "succeeded",
    }
    mockState.listeners.forEach(listener => listener())

    expect(registration.state().status).toBe("succeeded")
  })

  it("runs ForesightManager calls outside the Angular zone", () => {
    let outsideDepth = 0
    const runOutsideAngular = vi.fn(<T>(fn: () => T): T => {
      outsideDepth++
      try {
        return fn()
      } finally {
        outsideDepth--
      }
    })
    const recordedDepths: Record<string, number> = {}

    registerSpy.mockImplementationOnce(() => {
      recordedDepths["register"] = outsideDepth
    })
    setOptionsSpy.mockImplementationOnce(() => {
      recordedDepths["setOptions"] = outsideDepth
    })
    unregisterSpy.mockImplementationOnce(() => {
      recordedDepths["unregister"] = outsideDepth
    })
    addEventListenerSpy.mockImplementationOnce(() => {
      recordedDepths["addEventListener"] = outsideDepth
    })

    const service = createServiceWithZone({
      runOutsideAngular: runOutsideAngular as NgZone["runOutsideAngular"],
    })
    const element = document.createElement("button")
    const registration = service.register(element, { callback: vi.fn() })
    registration.setOptions({ callback: vi.fn(), name: "updated" })
    registration.unregister()
    service.listen("callbackCompleted", vi.fn())

    expect(recordedDepths).toEqual({
      register: 1,
      setOptions: 1,
      unregister: 1,
      addEventListener: 1,
    })
    expect(outsideDepth).toBe(0)
  })

  it("runs user callbacks inside the Angular zone", () => {
    const run = vi.fn((fn: () => unknown) => fn())
    const service = createServiceWithZone({ run: run as NgZone["run"] })
    const callback = vi.fn()
    service.register(document.createElement("button"), { callback })

    run.mockClear()
    const fired = { ...createUnregisteredSnapshot(), status: "succeeded" as const }
    mockState.lastCallbackWrapper?.(fired, HOVER_CONTEXT)

    expect(run).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith(fired, HOVER_CONTEXT)
  })

  it("runs state writes inside the Angular zone", () => {
    const run = vi.fn((fn: () => unknown) => fn())
    const service = createServiceWithZone({ run: run as NgZone["run"] })
    const registration = service.register(document.createElement("button"), { callback: vi.fn() })

    run.mockClear()
    mockState.currentSnapshot = {
      ...createUnregisteredSnapshot(),
      isRegistered: true,
      status: "succeeded",
    }
    mockState.listeners.forEach(listener => listener())

    expect(run).toHaveBeenCalledTimes(1)
    expect(registration.state().status).toBe("succeeded")

    run.mockClear()
    registration.unregister()

    expect(run).toHaveBeenCalledTimes(1)
    expect(registration.state().isRegistered).toBe(false)
  })

  it("resets the state signal on unregister", () => {
    const service = createService()
    const registration = service.register(document.createElement("button"), { callback: vi.fn() })

    mockState.currentSnapshot = { ...createUnregisteredSnapshot(), isRegistered: true }
    mockState.listeners.forEach(listener => listener())
    expect(registration.state().isRegistered).toBe(true)

    registration.unregister()

    expect(registration.state().isRegistered).toBe(false)
    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("ignores repeated unregister calls", () => {
    const service = createService()
    const registration = service.register(document.createElement("button"), { callback: vi.fn() })

    registration.unregister()
    registration.unregister()

    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("subscribes to manager events and aborts on unsubscribe", () => {
    const service = createService()
    const listener = vi.fn()
    const unsubscribe = service.listen("callbackCompleted", listener)

    expect(addEventListenerSpy).toHaveBeenCalledTimes(1)
    expect(addEventListenerSpy).toHaveBeenCalledWith("callbackCompleted", expect.any(Function), {
      signal: expect.any(AbortSignal),
    })

    const signal = addEventListenerSpy.mock.calls[0][2]?.signal as AbortSignal
    expect(signal.aborted).toBe(false)

    unsubscribe()

    expect(signal.aborted).toBe(true)
  })

  it("forwards manager events to the listener", () => {
    const service = createService()
    const listener = vi.fn()
    service.listen("callbackCompleted", listener)

    const registeredListener = addEventListenerSpy.mock.calls[0][1]
    const fakeEvent = { type: "callbackCompleted", timestamp: 1 }
    registeredListener(fakeEvent)

    expect(listener).toHaveBeenCalledWith(fakeEvent)
  })
})
