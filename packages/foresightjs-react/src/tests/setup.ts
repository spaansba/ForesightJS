import { beforeEach, vi } from "vite-plus/test"
import type {
  ForesightCallback,
  ForesightElementState,
  ForesightRegisterOptions,
  ForesightRegisterOptionsWithoutElement,
  ForesightCallbackContext,
} from "js.foresight"

export const HOVER_CONTEXT: ForesightCallbackContext = {
  hitType: { kind: "mouse", subType: "hover" },
}

export const mockState = {
  listeners: [] as Array<() => void>,
  boundsListeners: [] as Array<() => void>,
  currentSnapshot: null as ForesightElementState | null,
  lastCallbackWrapper: null as ForesightCallback | null,
  registeredElements: new Set<Element>(),
}

const EMPTY_RECT = { top: 0, left: 0, right: 0, bottom: 0 }

export const registerSpy = vi.fn<(opts: ForesightRegisterOptions) => void>()
export const setOptionsSpy =
  vi.fn<(element: unknown, opts: ForesightRegisterOptionsWithoutElement) => void>()
export const unregisterSpy = vi.fn<() => void>()
/* oxlint-disable @typescript-eslint/no-explicit-any */
export const addEventListenerSpy =
  vi.fn<
    (type: string, listener: (...args: any[]) => void, options?: { signal?: AbortSignal }) => void
  >()
export const removeEventListenerSpy =
  vi.fn<(type: string, listener: (...args: any[]) => void) => void>()
/* oxlint-enable @typescript-eslint/no-explicit-any */

// One shared reset for every test file - new spies or mockState fields only
// need to be added here.
beforeEach(() => {
  vi.clearAllMocks()
  mockState.listeners = []
  mockState.boundsListeners = []
  mockState.currentSnapshot = null
  mockState.lastCallbackWrapper = null
  // clear() rather than reassign: the mocked instance holds this Set by reference
  mockState.registeredElements.clear()
})

vi.mock("js.foresight", async importOriginal => {
  const actual = await importOriginal<typeof import("js.foresight")>()
  // Stable default registered snapshot: useSyncExternalStore requires getSnapshot
  // to return a cached value between store updates.
  const registeredSnapshot = { ...actual.createUnregisteredSnapshot(), isRegistered: true }

  const mockInstance = {
    register: (opts: ForesightRegisterOptions) => {
      registerSpy(opts)
      mockState.lastCallbackWrapper = opts.callback
      mockState.registeredElements.add(opts.element)

      return {
        unregister: () => {
          mockState.registeredElements.delete(opts.element)
          unregisterSpy()
        },
        setOptions: (next: ForesightRegisterOptionsWithoutElement) => {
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
        subscribeToBounds: (fn: () => void) => {
          mockState.boundsListeners.push(fn)

          return () => {
            mockState.boundsListeners = mockState.boundsListeners.filter(l => l !== fn)
          }
        },
        getBounds: () => ({
          originalRect: EMPTY_RECT as DOMRectReadOnly,
          expandedRect: EMPTY_RECT,
        }),
      }
    },
    addEventListener: addEventListenerSpy,
    removeEventListener: removeEventListenerSpy,
    registeredElements: mockState.registeredElements,
  }

  vi.spyOn(actual.ForesightManager, "instance", "get").mockReturnValue(
    mockInstance as unknown as (typeof actual.ForesightManager)["instance"]
  )

  return {
    ...actual,
    ForesightManager: {
      instance: mockInstance,
    },
  }
})
