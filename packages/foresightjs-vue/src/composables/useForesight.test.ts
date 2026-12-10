import { defineComponent, h, nextTick, reactive, ref } from "vue"
import { mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { createUnregisteredSnapshot, type ForesightCallback } from "js.foresight"
import {
  mockState,
  reactivateSpy,
  registerSpy,
  setOptionsSpy,
  unregisterSpy,
  HOVER_CONTEXT,
} from "../tests/setup"
import type { ForesightOptions } from "../types"
import { useForesight } from "./useForesight"

beforeEach(() => {
  registerSpy.mockClear()
  setOptionsSpy.mockClear()
  unregisterSpy.mockClear()
  mockState.listeners = []
  mockState.lastCallbackWrapper = null
  mockState.currentSnapshot = null
})

describe("useForesight", () => {
  it("registers the element when elementRef is bound via :ref", async () => {
    const cb = vi.fn()
    const Component = defineComponent({
      setup() {
        return useForesight({
          callback: cb,
          name: "test-btn",
        })
      },
      render() {
        return h("button", { ref: this.elementRef, "data-testid": "el" })
      },
    })

    mount(Component, { attachTo: document.body })
    await nextTick()

    expect(registerSpy).toHaveBeenCalledTimes(1)
    const arg = registerSpy.mock.calls[0][0]
    expect(arg.element).toBeInstanceOf(HTMLButtonElement)
    expect(arg.name).toBe("test-btn")
  })

  it("reactivates the bound element", async () => {
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: vi.fn() })
      },
      render() {
        return h("button", { ref: this.elementRef })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()
    wrapper.vm.reactivate()

    expect(reactivateSpy).toHaveBeenCalledWith(wrapper.element)
  })

  it("accepts a getter as options (reactive deps tracked)", async () => {
    const cb = vi.fn()
    const Component = defineComponent({
      setup() {
        return useForesight(() => ({
          callback: cb,
          name: "getter-opts",
        }))
      },
      render() {
        return h("button", { ref: this.elementRef, "data-testid": "el" })
      },
    })

    mount(Component, { attachTo: document.body })
    await nextTick()

    expect(registerSpy).toHaveBeenCalledTimes(1)
    const arg = registerSpy.mock.calls[0][0]
    expect(arg.name).toBe("getter-opts")
  })

  it("does not register when elementRef is never called", async () => {
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: vi.fn() })
      },
      render() {
        return h("span", "no ref here")
      },
    })

    mount(Component, { attachTo: document.body })
    await nextTick()

    expect(registerSpy).not.toHaveBeenCalled()
  })

  it("unregisters on unmount", async () => {
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: vi.fn() })
      },
      render() {
        return h("button", { ref: this.elementRef })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()

    wrapper.unmount()
    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("unregisters when element is removed (elementRef receives null)", async () => {
    const Component = defineComponent({
      setup() {
        const show = ref(true)
        const result = useForesight({ callback: vi.fn(), name: "removable" })

        return { ...result, show }
      },
      render() {
        return this.show
          ? h("button", { ref: this.elementRef, "data-testid": "btn" })
          : h("span", "gone")
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()
    expect(registerSpy).toHaveBeenCalledTimes(1)

    wrapper.vm.show = false
    await nextTick()
    expect(unregisterSpy).toHaveBeenCalledTimes(1)
  })

  it("forwards the callback to the manager", async () => {
    const cb = vi.fn()
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: cb })
      },
      render() {
        return h("button", { ref: this.elementRef })
      },
    })

    mount(Component, { attachTo: document.body })
    await nextTick()

    const fired = { ...createUnregisteredSnapshot(), status: "succeeded" as const }
    mockState.lastCallbackWrapper?.(fired, HOVER_CONTEXT)

    expect(cb).toHaveBeenCalledWith(fired, HOVER_CONTEXT)
  })

  it("returns flat refs with unregistered initial state", () => {
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: vi.fn() })
      },
      render() {
        return h("span", {
          "data-testid": "state",
          "data-registered": this.isRegistered,
        })
      },
    })

    const wrapper = mount(Component)
    expect(wrapper.get("[data-testid=state]").attributes("data-registered")).toBe("false")
  })

  it("reflects manager state updates pushed through subscribe", async () => {
    const Component = defineComponent({
      setup() {
        return useForesight({ callback: vi.fn() })
      },
      render() {
        return h("button", {
          ref: this.elementRef,
          "data-testid": "el",
          "data-status": this.status,
        })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()

    expect(wrapper.get("[data-testid=el]").attributes("data-status")).toBe("idle")

    mockState.currentSnapshot = {
      ...createUnregisteredSnapshot(),
      lifecycle: "attached",
      isRegistered: true,
      status: "succeeded",
    }
    mockState.listeners.forEach(l => l())
    await nextTick()

    expect(wrapper.get("[data-testid=el]").attributes("data-status")).toBe("succeeded")
  })

  it("forwards the latest callback (no stale closure)", async () => {
    const cb1 = vi.fn<ForesightCallback>()
    const cb2 = vi.fn<ForesightCallback>()

    const Component = defineComponent({
      setup() {
        const cb = ref<ForesightCallback>(cb1)
        const result = useForesight(() => ({
          name: "x",
          callback: cb.value,
        }))

        return { ...result, cb }
      },
      render() {
        return h("button", { ref: this.elementRef, "data-testid": "el" })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()

    wrapper.vm.cb = cb2
    await nextTick()
    await nextTick()

    const fired = { ...createUnregisteredSnapshot(), status: "succeeded" as const }
    mockState.lastCallbackWrapper?.(fired, HOVER_CONTEXT)

    expect(cb1).not.toHaveBeenCalled()
    expect(cb2).toHaveBeenCalledWith(fired, HOVER_CONTEXT)
  })

  it("patches options on the same element without unregistering", async () => {
    const Component = defineComponent({
      setup() {
        const name = ref("first")
        const result = useForesight(() => ({
          name: name.value,
          callback: vi.fn(),
        }))

        return { ...result, name }
      },
      render() {
        return h("button", { ref: this.elementRef, "data-testid": "el" })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()
    registerSpy.mockClear()

    wrapper.vm.name = "second"
    await nextTick()
    await nextTick()

    expect(setOptionsSpy).toHaveBeenCalled()
    const lastCall = setOptionsSpy.mock.calls[setOptionsSpy.mock.calls.length - 1]
    expect(lastCall?.[1].name).toBe("second")
    expect(unregisterSpy).not.toHaveBeenCalled()
  })

  it("patches hitSlop on the same element without unregistering", async () => {
    const Component = defineComponent({
      setup() {
        const hitSlop = ref(10)
        const result = useForesight(() => ({
          name: "slop",
          hitSlop: hitSlop.value,
          callback: vi.fn(),
        }))

        return { ...result, hitSlop }
      },
      render() {
        return h("button", { ref: this.elementRef, "data-testid": "el" })
      },
    })

    const wrapper = mount(Component, { attachTo: document.body })
    await nextTick()
    registerSpy.mockClear()

    wrapper.vm.hitSlop = 50
    await nextTick()
    await nextTick()

    expect(setOptionsSpy).toHaveBeenCalled()
    const lastCall = setOptionsSpy.mock.calls[setOptionsSpy.mock.calls.length - 1]
    expect(lastCall?.[1].hitSlop).toBe(50)
    expect(unregisterSpy).not.toHaveBeenCalled()
  })

  describe("element swaps via elementRef", () => {
    it("re-registers when elementRef receives a different element", async () => {
      const Component = defineComponent({
        setup() {
          const useSpan = ref(false)
          const result = useForesight({ callback: vi.fn(), name: "swap" })

          return { ...result, useSpan }
        },
        render() {
          return h("div", [
            this.useSpan
              ? h("span", { ref: this.elementRef, "data-testid": "b" })
              : h("button", { ref: this.elementRef, "data-testid": "a" }),
          ])
        },
      })

      const wrapper = mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].element).toBeInstanceOf(HTMLButtonElement)

      wrapper.vm.useSpan = true
      await nextTick()

      expect(unregisterSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy).toHaveBeenCalledTimes(2)
      expect(registerSpy.mock.calls[1][0].element).toBeInstanceOf(HTMLSpanElement)
    })
  })

  describe("enabled option", () => {
    it("registers as disabled when enabled is false", async () => {
      const Component = defineComponent({
        setup() {
          return useForesight({
            callback: vi.fn(),
            name: "disabled-btn",
            enabled: false,
          })
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBe(false)
    })

    it("registers as enabled when enabled is true (explicit)", async () => {
      const Component = defineComponent({
        setup() {
          return useForesight({
            callback: vi.fn(),
            name: "enabled-btn",
            enabled: true,
          })
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBe(true)
    })

    it("registers when enabled is undefined (default)", async () => {
      const Component = defineComponent({
        setup() {
          return useForesight({
            callback: vi.fn(),
            name: "default-btn",
          })
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].enabled).toBeUndefined()
    })

    it("patches enabled (true → false) without unregistering", async () => {
      const Component = defineComponent({
        setup() {
          const enabled = ref(true)
          const result = useForesight(() => ({
            callback: vi.fn(),
            name: "toggle-btn",
            enabled: enabled.value,
          }))

          return { ...result, enabled }
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      const wrapper = mount(Component, { attachTo: document.body })
      await nextTick()
      expect(registerSpy).toHaveBeenCalledTimes(1)

      wrapper.vm.enabled = false
      await nextTick()
      await nextTick()

      expect(unregisterSpy).not.toHaveBeenCalled()
      const lastCall = setOptionsSpy.mock.calls.at(-1)
      expect(lastCall?.[1].enabled).toBe(false)
    })

    it("patches enabled when a ref options object is mutated in place", async () => {
      const options = ref<ForesightOptions>({
        callback: vi.fn(),
        name: "in-place-ref",
        enabled: true,
      })

      const Component = defineComponent({
        setup() {
          return useForesight(options)
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()
      expect(registerSpy).toHaveBeenCalledTimes(1)
      setOptionsSpy.mockClear()

      options.value.enabled = false
      await nextTick()
      await nextTick()

      expect(unregisterSpy).not.toHaveBeenCalled()
      const lastCall = setOptionsSpy.mock.calls.at(-1)
      expect(lastCall?.[1].enabled).toBe(false)
    })

    it("patches enabled when a reactive options object is mutated in place", async () => {
      const options = reactive<ForesightOptions>({
        callback: vi.fn(),
        name: "in-place-reactive",
        enabled: true,
      })

      const Component = defineComponent({
        setup() {
          return useForesight(options)
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()
      expect(registerSpy).toHaveBeenCalledTimes(1)
      setOptionsSpy.mockClear()

      options.enabled = false
      await nextTick()
      await nextTick()

      expect(unregisterSpy).not.toHaveBeenCalled()
      const lastCall = setOptionsSpy.mock.calls.at(-1)
      expect(lastCall?.[1].enabled).toBe(false)
    })

    it("patches enabled (false → true) without re-registering", async () => {
      const Component = defineComponent({
        setup() {
          const enabled = ref(false)
          const result = useForesight(() => ({
            callback: vi.fn(),
            name: "toggle-btn",
            enabled: enabled.value,
          }))

          return { ...result, enabled }
        },
        render() {
          return h("button", { ref: this.elementRef, "data-testid": "el" })
        },
      })

      const wrapper = mount(Component, { attachTo: document.body })
      await nextTick()
      expect(registerSpy).toHaveBeenCalledTimes(1)

      wrapper.vm.enabled = true
      await nextTick()
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      const lastCall = setOptionsSpy.mock.calls.at(-1)
      expect(lastCall?.[1].enabled).toBe(true)
    })
  })

  describe("comment node filtering", () => {
    it("does not register when elementRef receives a comment node component", async () => {
      const ChildComponent = defineComponent({
        props: { show: { type: Boolean, default: false } },
        render() {
          return this.show ? h("div", "visible") : null
        },
      })

      const Component = defineComponent({
        components: { ChildComponent },
        setup() {
          return useForesight({
            callback: vi.fn(),
            name: "comment",
          })
        },
        render() {
          return h(ChildComponent, { ref: this.elementRef, show: false })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).not.toHaveBeenCalled()
    })

    it("registers when elementRef receives a real component element", async () => {
      const ChildComponent = defineComponent({
        render() {
          return h("div", { "data-testid": "child-el" }, "visible")
        },
      })

      const Component = defineComponent({
        components: { ChildComponent },
        setup() {
          return useForesight({
            callback: vi.fn(),
            name: "component-ref",
          })
        },
        render() {
          return h(ChildComponent, { ref: this.elementRef })
        },
      })

      mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].element).toBeInstanceOf(HTMLDivElement)
    })

    it("registers when v-if transitions component from unmounted to mounted", async () => {
      const ChildComponent = defineComponent({
        render() {
          return h("div", { "data-testid": "child" }, "hello")
        },
      })

      const Component = defineComponent({
        components: { ChildComponent },
        setup() {
          const show = ref(false)
          const result = useForesight({
            callback: vi.fn(),
            name: "v-if-toggle",
          })

          return { ...result, show }
        },
        render() {
          return this.show ? h(ChildComponent, { ref: this.elementRef }) : h("span", "placeholder")
        },
      })

      const wrapper = mount(Component, { attachTo: document.body })
      await nextTick()

      expect(registerSpy).not.toHaveBeenCalled()

      wrapper.vm.show = true
      await nextTick()

      expect(registerSpy).toHaveBeenCalledTimes(1)
      expect(registerSpy.mock.calls[0][0].element).toBeInstanceOf(HTMLDivElement)
    })
  })
})
