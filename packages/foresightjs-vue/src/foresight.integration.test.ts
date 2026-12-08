import { afterEach, describe, expect, it } from "vite-plus/test"
import { defineComponent, h, nextTick, reactive, ref, withDirectives } from "vue"
import { mount } from "@vue/test-utils"
import { ForesightManager } from "js.foresight"
import { Foresight, useForesight, vForesight } from "./index"

const { registeredElements } = ForesightManager.instance

afterEach(() => {
  document.body.innerHTML = ""
})

describe("against the real ForesightManager", () => {
  it("useForesight registers, mirrors core state, patches options and unregisters", async () => {
    const name = ref("first")
    const Comp = defineComponent({
      setup() {
        const {
          elementRef,
          isRegistered,
          name: stateName,
        } = useForesight(() => ({
          callback: () => {},
          name: name.value,
        }))

        return () => h("a", { ref: elementRef }, `${isRegistered.value}:${stateName.value}`)
      },
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    const element = wrapper.element
    await nextTick()
    expect(registeredElements.has(element)).toBe(true)
    expect(wrapper.text()).toBe("true:first")

    name.value = "second"
    await nextTick()
    await nextTick()
    expect(registeredElements.get(element)?.name).toBe("second")
    expect(wrapper.text()).toBe("true:second")

    wrapper.unmount()
    expect(registeredElements.has(element)).toBe(false)
  })

  it("Foresight `as` with a multi-root component renders without registering", () => {
    const MultiRoot = defineComponent({ render: () => [h("a", "one"), h("a", "two")] })
    const before = registeredElements.size

    const wrapper = mount(Foresight, {
      props: { as: MultiRoot, callback: () => {} },
      attachTo: document.body,
    })

    expect(wrapper.findAll("a")).toHaveLength(2)
    expect(registeredElements.size).toBe(before)
    wrapper.unmount()
  })

  it("vForesight registers on mount and unregisters on unmount", () => {
    const Comp = defineComponent({
      render: () => withDirectives(h("button"), [[vForesight, () => {}]]),
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    const element = wrapper.element
    expect(registeredElements.has(element)).toBe(true)

    wrapper.unmount()
    expect(registeredElements.has(element)).toBe(false)
  })

  it("patches hitSlop when a reactive options object's nested hitSlop is mutated in place", async () => {
    const options = reactive({
      callback: () => {},
      name: "nested-slop",
      hitSlop: { top: 10, left: 10, right: 10, bottom: 10 },
    })

    const Comp = defineComponent({
      setup() {
        const { elementRef } = useForesight(options)
        return () => h("button", { ref: elementRef })
      },
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    await nextTick()
    const element = wrapper.element
    expect(registeredElements.get(element)?.hitSlop.top).toBe(10)

    options.hitSlop.top = 50
    await nextTick()
    await nextTick()
    expect(registeredElements.get(element)?.hitSlop.top).toBe(50)

    wrapper.unmount()
  })

  it("registers with the latest options when element mounts conditionally later", async () => {
    const show = ref(false)
    const name = ref("stale")

    const Comp = defineComponent({
      setup() {
        const { elementRef } = useForesight(() => ({
          callback: () => {},
          name: name.value,
        }))
        return () => (show.value ? h("button", { ref: elementRef }) : h("span"))
      },
    })

    const wrapper = mount(Comp, { attachTo: document.body })
    await nextTick()
    expect(registeredElements.size).toBe(0)

    name.value = "fresh"
    show.value = true
    await nextTick()
    expect(registeredElements.get(wrapper.element)?.name).toBe("fresh")

    wrapper.unmount()
  })
})
