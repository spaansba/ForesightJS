import { render } from "@testing-library/react"
import { describe, expect, it, vi } from "vite-plus/test"
import type { ForesightEvent, ForesightEventMap } from "js.foresight"
import { offSpy, onSpy } from "../tests/setup"
import { useForesightEvent } from "./useForesightEvent"

type ProbeProps<K extends ForesightEvent> = {
  eventType: K
  listener: (event: ForesightEventMap[K]) => void
}

const Probe = <K extends ForesightEvent>({ eventType, listener }: ProbeProps<K>) => {
  useForesightEvent(eventType, listener)

  return <span data-testid="probe" />
}

describe("useForesightEvent", () => {
  it("subscribes to the event on mount", () => {
    const listener = vi.fn()
    render(<Probe eventType="callbackCompleted" listener={listener} />)

    expect(onSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledWith("callbackCompleted", expect.any(Function))
  })

  it("unsubscribes on unmount", () => {
    const listener = vi.fn()
    const { unmount } = render(<Probe eventType="callbackCompleted" listener={listener} />)

    expect(offSpy).not.toHaveBeenCalled()

    unmount()

    expect(offSpy).toHaveBeenCalledTimes(1)
  })

  it("forwards events to the listener", () => {
    const listener = vi.fn()
    render(<Probe eventType="callbackCompleted" listener={listener} />)

    const registeredListener = onSpy.mock.calls[0][1]
    const fakeEvent = { type: "callbackCompleted", timestamp: 1 }

    registeredListener(fakeEvent)

    expect(listener).toHaveBeenCalledWith(fakeEvent)
  })

  it("always calls the latest listener (no stale closure)", () => {
    const listener1 = vi.fn()
    const listener2 = vi.fn()

    const { rerender } = render(<Probe eventType="callbackCompleted" listener={listener1} />)
    rerender(<Probe eventType="callbackCompleted" listener={listener2} />)

    const registeredListener = onSpy.mock.calls[0][1]
    const fakeEvent = { type: "callbackCompleted", timestamp: 1 }
    registeredListener(fakeEvent)

    expect(listener1).not.toHaveBeenCalled()
    expect(listener2).toHaveBeenCalledWith(fakeEvent)
  })

  it("does not re-subscribe when only the listener reference changes", () => {
    const listener1 = vi.fn()
    const listener2 = vi.fn()

    const { rerender } = render(<Probe eventType="callbackCompleted" listener={listener1} />)
    rerender(<Probe eventType="callbackCompleted" listener={listener2} />)

    expect(onSpy).toHaveBeenCalledTimes(1)
  })

  it("re-subscribes when the event type changes", () => {
    const listener = vi.fn()

    const { rerender } = render(<Probe eventType="callbackCompleted" listener={listener} />)

    onSpy.mockClear()

    rerender(<Probe eventType="elementRegistered" listener={listener} />)

    expect(offSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledWith("elementRegistered", expect.any(Function))
  })
})
