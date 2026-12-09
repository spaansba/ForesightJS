import { defineComponent, h, ref, nextTick } from "vue"
import { mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vite-plus/test"
import type { ForesightEvent } from "js.foresight"
import { offSpy, onSpy } from "../tests/setup"
import { useForesightEvent } from "./useForesightEvent"

beforeEach(() => {
  onSpy.mockClear()
  offSpy.mockClear()
})

describe("useForesightEvent", () => {
  it("subscribes to the event on mount", () => {
    const listener = vi.fn()
    const Component = defineComponent({
      setup() {
        useForesightEvent("callbackCompleted", listener)
      },
      render() {
        return h("span")
      },
    })

    mount(Component)

    expect(onSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledWith("callbackCompleted", expect.any(Function))
  })

  it("unsubscribes on unmount", () => {
    const listener = vi.fn()
    const Component = defineComponent({
      setup() {
        useForesightEvent("callbackCompleted", listener)
      },
      render() {
        return h("span")
      },
    })

    const wrapper = mount(Component)

    expect(offSpy).not.toHaveBeenCalled()

    wrapper.unmount()

    expect(offSpy).toHaveBeenCalledTimes(1)
  })

  it("forwards events to the listener", () => {
    const listener = vi.fn()
    const Component = defineComponent({
      setup() {
        useForesightEvent("callbackCompleted", listener)
      },
      render() {
        return h("span")
      },
    })

    mount(Component)

    const registeredListener = onSpy.mock.calls[0][1]
    const fakeEvent = { type: "callbackCompleted", timestamp: 1 }

    registeredListener(fakeEvent)

    expect(listener).toHaveBeenCalledWith(fakeEvent)
  })

  it("always calls the latest listener (no stale closure)", async () => {
    const listener1 = vi.fn()
    const listener2 = vi.fn()

    const Component = defineComponent({
      setup() {
        const cb = ref(listener1)
        useForesightEvent("callbackCompleted", cb)

        return { cb }
      },
      render() {
        return h("span")
      },
    })

    const wrapper = mount(Component)
    wrapper.vm.cb = listener2
    await nextTick()

    const registeredListener = onSpy.mock.calls[0][1]
    const fakeEvent = { type: "callbackCompleted", timestamp: 1 }
    registeredListener(fakeEvent)

    expect(listener1).not.toHaveBeenCalled()
    expect(listener2).toHaveBeenCalledWith(fakeEvent)
  })

  it("does not re-subscribe when only the listener reference changes", async () => {
    const listener1 = vi.fn()
    const listener2 = vi.fn()

    const Component = defineComponent({
      setup() {
        const cb = ref(listener1)
        useForesightEvent("callbackCompleted", cb)

        return { cb }
      },
      render() {
        return h("span")
      },
    })

    const wrapper = mount(Component)
    wrapper.vm.cb = listener2
    await nextTick()

    // Should still be only one subscription - the initial one
    expect(onSpy).toHaveBeenCalledTimes(1)
  })

  it("re-subscribes when the event type changes", async () => {
    const listener = vi.fn()

    const Component = defineComponent({
      setup() {
        const eventType = ref<ForesightEvent>("callbackCompleted")
        useForesightEvent(() => eventType.value, listener)

        return { eventType }
      },
      render() {
        return h("span")
      },
    })

    const wrapper = mount(Component)

    onSpy.mockClear()

    wrapper.vm.eventType = "elementRegistered"
    await nextTick()

    expect(offSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledTimes(1)
    expect(onSpy).toHaveBeenCalledWith("elementRegistered", expect.any(Function))
  })
})
