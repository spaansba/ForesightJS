import { act, render } from "@testing-library/react"
import { describe, expect, it, vi } from "vite-plus/test"
import { createUnregisteredSnapshot, type ForesightCallback } from "js.foresight"
import {
  mockState,
  reactivateSpy,
  registerSpy,
  setOptionsSpy,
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
  const { elementRef, status, isRegistered } = useForesight<HTMLButtonElement>(options)
  if (!attach) {
    return null
  }

  return (
    <button data-testid="el" data-status={status} data-registered={isRegistered} ref={elementRef} />
  )
}

const AnchorProbe = ({ options }: ProbeProps) => {
  const { elementRef, status, isRegistered } = useForesight<HTMLAnchorElement>(options)

  return <a data-testid="el" data-status={status} data-registered={isRegistered} ref={elementRef} />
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

    const fired = { ...createUnregisteredSnapshot(), status: "succeeded" as const }
    act(() => {
      mockState.lastCallbackWrapper?.(fired, HOVER_CONTEXT)
    })

    expect(cb1).not.toHaveBeenCalled()
    expect(cb2).toHaveBeenCalledWith(fired, HOVER_CONTEXT)
  })

  it("patches options on the same element without unregistering", () => {
    const { rerender } = render(<ButtonProbe options={{ name: "x", callback: vi.fn() }} />)
    registerSpy.mockClear()
    unregisterSpy.mockClear()

    rerender(<ButtonProbe options={{ name: "y", callback: vi.fn() }} />)

    expect(setOptionsSpy).toHaveBeenCalled()
    const lastCall = setOptionsSpy.mock.calls[setOptionsSpy.mock.calls.length - 1]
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
    expect(getByTestId("el").getAttribute("data-status")).toBe("idle")

    await emitSnapshot({ status: "succeeded" })

    expect(getByTestId("el").getAttribute("data-status")).toBe("succeeded")
  })

  it("reactivates the attached element", () => {
    const Probe = () => {
      const { elementRef, reactivate } = useForesight<HTMLButtonElement>({ callback: vi.fn() })

      return <button data-testid="el" ref={elementRef} onClick={reactivate} />
    }
    const { getByTestId } = render(<Probe />)

    act(() => getByTestId("el").click())

    expect(reactivateSpy).toHaveBeenCalledWith(getByTestId("el"))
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
      expect(setOptionsSpy.mock.calls.at(-1)?.[1].enabled).toBe(true)
    })

    it("patches enabled (true → false) without unregistering", () => {
      const { rerender } = render(
        <ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: true }} />
      )
      expect(registerSpy).toHaveBeenCalledTimes(1)

      rerender(<ButtonProbe options={{ callback: vi.fn(), name: "x", enabled: false }} />)
      expect(unregisterSpy).not.toHaveBeenCalled()
      expect(setOptionsSpy.mock.calls.at(-1)?.[1].enabled).toBe(false)
    })
  })

  describe("meta option", () => {
    it("patches when meta content changes", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, meta: { v: 1 } }} />
      )
      setOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: { v: 2 } }} />)

      const metaCalls = setOptionsSpy.mock.calls.filter(
        c => (c[1].meta as { v?: number } | undefined)?.v === 2
      )
      expect(metaCalls.length).toBeGreaterThan(0)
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
      setOptionsSpy.mockClear()

      const next = circular(2)
      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: next }} />)

      expect(setOptionsSpy.mock.calls.at(-1)?.[1].meta).toBe(next)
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
      setOptionsSpy.mockClear()

      const next = twoStepLoop()
      rerender(<ButtonProbe options={{ name: "x", callback: cb, meta: next }} />)

      expect(setOptionsSpy.mock.calls.at(-1)?.[1].meta).toBe(next)
    })
  })

  describe("hitSlop option", () => {
    it("patches when hitSlop changes", () => {
      const cb = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "x", callback: cb, hitSlop: 10 }} />
      )
      setOptionsSpy.mockClear()

      rerender(<ButtonProbe options={{ name: "x", callback: cb, hitSlop: 50 }} />)

      const hitSlopCalls = setOptionsSpy.mock.calls.filter(c => c[1].hitSlop === 50)
      expect(hitSlopCalls.length).toBeGreaterThan(0)
    })
  })

  describe("late mount options sync", () => {
    it("registers with the latest options when a conditionally-rendered element mounts later", () => {
      const cb1 = vi.fn()
      const cb2 = vi.fn()
      const { rerender } = render(
        <ButtonProbe options={{ name: "stale", enabled: true, callback: cb1 }} attach={false} />
      )
      expect(registerSpy).not.toHaveBeenCalled()

      rerender(
        <ButtonProbe options={{ name: "fresh", enabled: false, callback: cb2 }} attach={true} />
      )

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].name).toBe("fresh")
      expect(registerSpy.mock.calls[0][0].enabled).toBe(false)
    })
  })

  describe("tracked properties", () => {
    it("never re-renders when only elementRef is read", async () => {
      let renders = 0
      const StaticRefProbe = () => {
        renders++
        const { elementRef } = useForesight<HTMLButtonElement>({
          name: "static",
          callback: vi.fn(),
        })

        return <button data-testid="el" ref={elementRef} />
      }

      render(<StaticRefProbe />)
      expect(renders).toBe(1)

      await emitSnapshot({ status: "succeeded", isIntersectingWithViewport: true, hitCount: 3 })
      expect(renders).toBe(1)
    })

    it("only re-renders when a read state field changes", async () => {
      let renders = 0
      const StatusOnlyProbe = () => {
        renders++
        const { elementRef, status } = useForesight<HTMLButtonElement>({
          name: "status-only",
          callback: vi.fn(),
        })

        return <button data-testid="el" data-status={status} ref={elementRef} />
      }

      const { getByTestId } = render(<StatusOnlyProbe />)
      const rendersAfterMount = renders
      expect(getByTestId("el").getAttribute("data-status")).toBe("idle")

      // Unread fields changing must not re-render.
      await emitSnapshot({ isIntersectingWithViewport: true, hitCount: 5 })
      expect(renders).toBe(rendersAfterMount)

      // Tracked field changing re-renders once.
      await emitSnapshot({ status: "succeeded", isIntersectingWithViewport: true, hitCount: 5 })
      expect(renders).toBe(rendersAfterMount + 1)
      expect(getByTestId("el").getAttribute("data-status")).toBe("succeeded")
    })

    it("starts tracking a property read conditionally on a later render", async () => {
      const ConditionalProbe = ({ showStatus }: { showStatus: boolean }) => {
        const foresight = useForesight<HTMLButtonElement>({
          name: "conditional",
          callback: vi.fn(),
        })
        const { elementRef } = foresight
        const status = showStatus ? foresight.status : "hidden"

        return <button data-testid="el" data-status={status} ref={elementRef} />
      }

      const { getByTestId, rerender } = render(<ConditionalProbe showStatus={false} />)
      rerender(<ConditionalProbe showStatus={true} />)
      expect(getByTestId("el").getAttribute("data-status")).toBe("idle")

      await emitSnapshot({ status: "running" })
      expect(getByTestId("el").getAttribute("data-status")).toBe("running")
    })

    it("returns the latest state when read outside render", async () => {
      let readStatus: string | undefined
      const HandlerProbe = () => {
        const foresight = useForesight<HTMLButtonElement>({ callback: vi.fn() })
        const { elementRef } = foresight

        return (
          <button
            data-testid="el"
            ref={elementRef}
            onClick={() => (readStatus = foresight.status)}
          />
        )
      }

      const { getByTestId } = render(<HandlerProbe />)
      await emitSnapshot({ status: "succeeded" })
      act(() => getByTestId("el").click())

      expect(readStatus).toBe("succeeded")
    })
  })
})
