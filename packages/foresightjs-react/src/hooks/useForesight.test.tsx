import { act, render } from "@testing-library/react"
import { describe, expect, it, vi } from "vite-plus/test"
import { createUnregisteredSnapshot, type ForesightCallback } from "js.foresight"
import {
  mockState,
  registerSpy,
  replaceElementOptionsSpy,
  unregisterSpy,
  HOVER_CONTEXT,
} from "../tests/setup"
import { emitSnapshot } from "../tests/helpers"
import type { ForesightOptions } from "../types"
import { useForesight } from "./useForesight"

type ProbeProps = {
  options: ForesightOptions
  attach?: boolean
}

const ButtonProbe = ({ options, attach = true }: ProbeProps) => {
  const { elementRef, isPredicted, isRegistered } = useForesight<HTMLButtonElement>(options)
  if (!attach) {
    return null
  }

  return (
    <button
      data-testid="el"
      data-predicted={isPredicted}
      data-registered={isRegistered}
      ref={elementRef}
    />
  )
}

const AnchorProbe = ({ options }: ProbeProps) => {
  const { elementRef, isPredicted, isRegistered } = useForesight<HTMLAnchorElement>(options)

  return (
    <a
      data-testid="el"
      data-predicted={isPredicted}
      data-registered={isRegistered}
      ref={elementRef}
    />
  )
}

describe("useForesight", () => {
  it("registers when the ref attaches a DOM node", () => {
    render(<ButtonProbe options={{ name: "x", callback: vi.fn() }} />)
    expect(registerSpy).toHaveBeenCalled()
    const arg = registerSpy.mock.calls[0][0]
    expect(arg.element).toBeInstanceOf(HTMLButtonElement)
    expect(arg.name).toBe("x")
  })

  it("does not register when no node attaches", () => {
    render(<ButtonProbe options={{ callback: vi.fn() }} attach={false} />)
    expect(registerSpy).not.toHaveBeenCalled()
  })

  it("unregisters once on unmount", () => {
    const { unmount } = render(<ButtonProbe options={{ callback: vi.fn() }} />)
    unmount()
    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("forwards the latest callback (no stale closure across re-renders)", () => {
    const cb1 = vi.fn<ForesightCallback>()
    const cb2 = vi.fn<ForesightCallback>()
    const { rerender } = render(<ButtonProbe options={{ name: "x", callback: cb1 }} />)
    rerender(<ButtonProbe options={{ name: "x", callback: cb2 }} />)

    const fired = { ...createUnregisteredSnapshot(false), isPredicted: true }
    act(() => {
      void mockState.lastCallbackWrapper?.(fired, HOVER_CONTEXT)
    })

    expect(cb1).not.toHaveBeenCalled()
    expect(cb2).toHaveBeenCalledWith(fired, HOVER_CONTEXT)
  })

  it("patches options on the same element without unregistering", () => {
    const { rerender } = render(<ButtonProbe options={{ name: "x", callback: vi.fn() }} />)
    registerSpy.mockClear()
    unregisterSpy.mockClear()

    rerender(<ButtonProbe options={{ name: "y", callback: vi.fn() }} />)

    expect(replaceElementOptionsSpy).toHaveBeenCalled()
    const lastCall =
      replaceElementOptionsSpy.mock.calls[replaceElementOptionsSpy.mock.calls.length - 1]
    expect(lastCall?.[1].name).toBe("y")
    expect(unregisterSpy).not.toHaveBeenCalled()
  })

  it("re-runs the lifecycle when the underlying node identity swaps", () => {
    const { rerender } = render(<ButtonProbe options={{ callback: vi.fn() }} />)
    registerSpy.mockClear()
    unregisterSpy.mockClear()

    rerender(<AnchorProbe options={{ callback: vi.fn() }} />)

    expect(unregisterSpy).toHaveBeenCalledTimes(1)
    expect(registerSpy).toHaveBeenCalled()
    const lastCall = registerSpy.mock.calls[registerSpy.mock.calls.length - 1]
    expect(lastCall?.[0].element).toBeInstanceOf(HTMLAnchorElement)
  })

  it("reflects manager state updates pushed through subscribe", async () => {
    const { getByTestId } = render(<ButtonProbe options={{ callback: vi.fn() }} />)
    expect(getByTestId("el").getAttribute("data-predicted")).toBe("false")

    await emitSnapshot({ isPredicted: true })

    expect(getByTestId("el").getAttribute("data-predicted")).toBe("true")
  })

  it("returns the unregistered initial snapshot before any node attaches", () => {
    const Capture = () => {
      const { isRegistered } = useForesight({ callback: vi.fn() })

      return <span data-testid="state" data-registered={isRegistered} />
    }
    const { getByTestId } = render(<Capture />)
    expect(getByTestId("state").getAttribute("data-registered")).toBe("false")
  })

  describe("enabled option", () => {
    it("registers as disabled when enabled is false", () => {
      render(<ButtonProbe options={{ callback: vi.fn(), enabled: false }} />)
      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBe(false)
    })

    it("registers as enabled when enabled is true (explicit)", () => {
      render(<ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: true }} />)
      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBe(true)
    })

    it("registers when enabled is undefined (default)", () => {
      render(<ButtonProbe options={{ callback: vi.fn(), name: "x" }} />)
      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBeUndefined()
    })

    it("patches enabled (false → true) without re-registering", () => {
      const { rerender } = render(
        <ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: false }} />
      )
      expect(registerSpy).toHaveBeenCalledTimes(1)

      rerender(<ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: true }} />)
      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(replaceElementOptionsSpy.mock.calls.at(-1)?.[1].enabled).toBe(true)
    })

    it("patches enabled (true → false) without unregistering", () => {
      const { rerender } = render(
        <ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: true }} />
      )
      expect(registerSpy).toHaveBeenCalledTimes(1)

      rerender(<ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: false }} />)
      expect(unregisterSpy).not.toHaveBeenCalled()
      expect(replaceElementOptionsSpy.mock.calls.at(-1)?.[1].enabled).toBe(false)
    })
  })

  describe("meta option", () => {
    it("patches when meta content changes", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: { v: 1 } }} />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: { v: 2 } }} />)

      const metaCalls = replaceElementOptionsSpy.mock.calls.filter(
        c => (c[1].meta as { v?: number } | undefined)?.v === 2
      )
      expect(metaCalls.length).toBeGreaterThan(0)
    })

    it("does not re-patch when meta content is unchanged across renders", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: { v: 1 } }} />
      )
      replaceElementOptionsSpy.mockClear()

      // New object, identical content - must not trigger a patch.
      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: { v: 1 } }} />)

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })

    it("does not re-patch when only a function inside meta changes identity", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: { track: () => "a" } }} />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: { track: () => "b" } }} />)

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })

    it("does not re-patch when circular array meta content is unchanged", () => {
      const circularList = () => {
        const list: unknown[] = [1]
        list.push(list)

        return { list }
      }
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: circularList() }} />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: circularList() }} />)

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })

    it("patches when circular meta content changes", () => {
      const circular = (v: number) => {
        const meta: { v: number; self?: unknown } = { v }
        meta.self = meta

        return meta
      }
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: circular(1) }} />
      )
      replaceElementOptionsSpy.mockClear()

      const next = circular(2)
      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: next }} />)

      expect(replaceElementOptionsSpy.mock.calls.at(-1)?.[1].meta).toBe(next)
    })

    it("does not re-patch when circular meta content is unchanged", () => {
      const circular = () => {
        const meta: { v: number; self?: unknown } = { v: 1 }
        meta.self = meta

        return meta
      }
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: circular() }} />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: circular() }} />)

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })

    it("does not re-patch when a Map or class instance inside meta is content-equal", () => {
      class Point {
        constructor(public x: number) {}
      }
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe
          options={{
            name: "x",
            callback: cb,
            meta: { map: new Map([[1, 2]]), point: new Point(1) },
          }}
        />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(
        <ButtonProbe
          options={{
            name: "x",
            callback: cb,
            meta: { map: new Map([[1, 2]]), point: new Point(1) },
          }}
        />
      )

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })

    it("patches when circular meta changes shape", () => {
      const selfLoop = () => {
        const meta: { self?: unknown } = {}
        meta.self = meta

        return meta
      }
      const twoStepLoop = () => {
        const meta: { self?: unknown } = {}
        meta.self = { self: meta }

        return meta
      }
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: selfLoop() }} />
      )
      replaceElementOptionsSpy.mockClear()

      const next = twoStepLoop()
      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: next }} />)

      expect(replaceElementOptionsSpy.mock.calls.at(-1)?.[1].meta).toBe(next)
    })

    it("does not loop when an inline meta object causes patches to replace the snapshot", () => {
      // Mimic the real manager: meta is compared by identity, so every patch
      // with a fresh meta object replaces the snapshot and notifies subscribers.
      replaceElementOptionsSpy.mockImplementation(() => {
        mockState.currentSnapshot = {
          ...(mockState.currentSnapshot ?? createUnregisteredSnapshot(false)),
        }
        mockState.listeners.forEach(l => l())
      })

      try {
        const InlineMetaProbe = () => {
          // meta created inside render - new identity every render
          const { elementRef } = useForesight<HTMLButtonElement>({
            name: "x",
            callback: vi.fn(),
            meta: { v: 1 },
          })

          return <button data-testid="el" ref={elementRef} />
        }

        // Without content-based meta comparison this loops:
        // patch -> new snapshot -> re-render -> new meta identity -> patch ...
        // and React throws "Maximum update depth exceeded".
        render(<InlineMetaProbe />)

        expect(replaceElementOptionsSpy.mock.calls.length).toBeLessThanOrEqual(2)
      } finally {
        replaceElementOptionsSpy.mockReset()
      }
    })
  })

  describe("hitSlop option", () => {
    it("patches when hitSlop changes", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, hitSlop: 10 }} />
      )
      replaceElementOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, hitSlop: 50 }} />)

      const hitSlopCalls = replaceElementOptionsSpy.mock.calls.filter(c => c[1].hitSlop === 50)
      expect(hitSlopCalls.length).toBeGreaterThan(0)
    })

    it("does not re-patch when hitSlop content is unchanged across renders", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe
          options={{ name: "x", callback: cb, hitSlop: { top: 1, left: 2, right: 3, bottom: 4 } }}
        />
      )
      replaceElementOptionsSpy.mockClear()

      // New object, identical content - must not trigger a patch.
      rerender(
        <ButtonProbe
          options={{ name: "x", callback: cb, hitSlop: { top: 1, left: 2, right: 3, bottom: 4 } }}
        />
      )

      expect(replaceElementOptionsSpy).not.toHaveBeenCalled()
    })
  })
})
