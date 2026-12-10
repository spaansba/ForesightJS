import { beforeEach, vi } from "vite-plus/test"
import type {
  ForesightCallback,
  ForesightCallbackContext,
  ForesightElementState,
  ForesightOptions,
  ForesightRegisterOptions,
} from "js.foresight"

export const HOVER_CONTEXT: ForesightCallbackContext = {
  hitType: { kind: "mouse", subType: "hover" },
}

export const mockState = {
  listeners: [] as Array<() => void>,
  currentSnapshot: null as ForesightElementState | null,
  lastCallbackWrapper: null as ForesightCallback | null,
  registeredElements: new Set<Element>(),
}

export const registerSpy = vi.fn<(opts: ForesightRegisterOptions) => void>()
export const setOptionsSpy = vi.fn<(element: unknown, opts: Partial<ForesightOptions>) => void>()
export const unregisterSpy = vi.fn<() => void>()
export const reactivateSpy = vi.fn<(element: unknown) => void>()
export const offSpy = vi.fn<() => void>()
/* oxlint-disable-next-line @typescript-eslint/no-explicit-any */
export const onSpy = vi.fn<(type: string, listener: (...args: any[]) => void) => () => void>(
  () => offSpy
)

beforeEach(() => {
  vi.clearAllMocks()
  mockState.listeners = []
  mockState.currentSnapshot = null
  mockState.lastCallbackWrapper = null
  // clear() rather than reassign: the mocked instance holds this Set by reference
  mockState.registeredElements.clear()
})

export const mockForesight = (actual: typeof import("js.foresight")) => {
  // Stable registered snapshot: useSyncExternalStore requires getSnapshot to
  // return a cached value between store updates.
  const registeredSnapshot = {
    ...actual.createUnregisteredSnapshot(),
    lifecycle: "attached" as const,
    isRegistered: true,
  }

  const register = (opts: ForesightRegisterOptions) => {
    registerSpy(opts)
    mockState.lastCallbackWrapper = opts.callback
    mockState.registeredElements.add(opts.element)

    return {
      unregister: () => {
        mockState.registeredElements.delete(opts.element)
        unregisterSpy()
      },
      setOptions: (next: ForesightOptions) => {
        if (!mockState.registeredElements.has(opts.element)) {
          return
        }

        setOptionsSpy(opts.element, next)
        mockState.lastCallbackWrapper = next.callback
      },
      subscribe: (fn: () => void) => {
        mockState.listeners.push(fn)

        return () => {
          mockState.listeners = mockState.listeners.filter(l => l !== fn)
        }
      },
      getSnapshot: () => mockState.currentSnapshot ?? registeredSnapshot,
    }
  }

  const bindElement = (
    opts: ForesightRegisterOptions,
    owner: { onChange: () => void; onRelease: () => void }
  ) => {
    const { unregister, setOptions, subscribe, getSnapshot } = register(opts)
    const unsubscribe = subscribe(owner.onChange)

    return {
      unregister: () => {
        unsubscribe()
        unregister()
        owner.onRelease()
      },
      setOptions,
      getSnapshot,
    }
  }

  const mockInstance = {
    register,
    bindElement,
    reactivate: reactivateSpy,
    on: onSpy,
    registeredElements: mockState.registeredElements,
  }

  vi.spyOn(actual.ForesightManager, "instance", "get").mockReturnValue(
    mockInstance as unknown as (typeof actual.ForesightManager)["instance"]
  )

  return { ...actual, ForesightManager: { instance: mockInstance } }
}
