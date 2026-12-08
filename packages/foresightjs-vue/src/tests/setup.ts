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
  currentSnapshot: null as ForesightElementState | null,
  lastCallbackWrapper: null as ForesightCallback | null,
  registeredElements: new Set<Element>(),
}

beforeEach(() => {
  // clear() rather than reassign: the mocked instance holds this Set by reference
  mockState.registeredElements.clear()
})

export const registerSpy = vi.fn<(opts: ForesightRegisterOptions) => void>()
export const replaceElementOptionsSpy =
  vi.fn<(element: unknown, opts: Partial<ForesightRegisterOptionsWithoutElement>) => void>()
export const unregisterSpy = vi.fn<() => void>()
/* oxlint-disable @typescript-eslint/no-explicit-any */
export const addEventListenerSpy =
  vi.fn<
    (type: string, listener: (...args: any[]) => void, options?: { signal?: AbortSignal }) => void
  >()
export const removeEventListenerSpy =
  vi.fn<(type: string, listener: (...args: any[]) => void) => void>()
/* oxlint-enable @typescript-eslint/no-explicit-any */

vi.mock("js.foresight", async importOriginal => {
  const actual = await importOriginal<typeof import("js.foresight")>()

  return {
    ...actual,
    ForesightManager: {
      instance: {
        register: (opts: ForesightRegisterOptions) => {
          registerSpy(opts)
          mockState.lastCallbackWrapper = opts.callback
          mockState.registeredElements.add(opts.element)

          return {
            ...(mockState.currentSnapshot ?? actual.createUnregisteredSnapshot(false)),
            unregister: () => {
              mockState.registeredElements.delete(opts.element)
              unregisterSpy()
            },
            subscribe: (fn: () => void) => {
              mockState.listeners.push(fn)

              return () => {
                mockState.listeners = mockState.listeners.filter(l => l !== fn)
              }
            },
            getSnapshot: () =>
              mockState.currentSnapshot ?? actual.createUnregisteredSnapshot(false),
          }
        },
        replaceElementOptions: (
          _element: unknown,
          opts: Partial<{ callback: ForesightCallback }>
        ) => {
          replaceElementOptionsSpy(_element, opts)
          if (opts.callback) {
            mockState.lastCallbackWrapper = opts.callback
          }
        },
        addEventListener: addEventListenerSpy,
        removeEventListener: removeEventListenerSpy,
        registeredElements: mockState.registeredElements,
      },
    },
  }
})
