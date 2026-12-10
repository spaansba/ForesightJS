import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { LitElement, html, nothing, render } from "lit"
import { ForesightManager, type ForesightCallback, type ForesightOptions } from "js.foresight"
import { ForesightController, ForesightEventController, foresight } from "../src/index"

let manager: ForesightManager

beforeEach(async () => {
  manager = ForesightManager.initialize({
    enableTabPrediction: false,
    enableScrollPrediction: false,
  })
  await new Promise(resolve => setTimeout(resolve, 10))
})

afterEach(() => {
  document.body.replaceChildren()

  for (const element of manager.registeredElements.keys()) {
    manager.unregister(element)
  }
})

class DirectiveHost extends LitElement {
  static override properties = { options: { attribute: false }, show: { attribute: false } }
  declare options: ForesightOptions
  declare show: boolean

  constructor() {
    super()
    this.show = true
  }

  override render() {
    return this.show ? html`<a href="/about" ${foresight(this.options)}>About</a>` : nothing
  }
}
customElements.define("directive-host", DirectiveHost)

class ControllerHost extends LitElement {
  static override properties = { options: { attribute: false } }
  declare options: ForesightOptions
  renders = 0
  readonly about = new ForesightController(this, () => ({
    callback: this.options.callback,
    enabled: this.options.enabled,
  }))

  override render() {
    this.renders++

    return html`<a href="/about" ${this.about.attach}>${this.about.state.status}</a>`
  }
}
customElements.define("controller-host", ControllerHost)

class EventHost extends LitElement {
  registered: string[] = []
  readonly events = new ForesightEventController(this, "elementRegistered", event => {
    this.registered.push(event.state.name)
  })

  override render() {
    return html`<a ${foresight({ callback: () => {}, name: "own" })}></a>`
  }
}
customElements.define("event-host", EventHost)

const mount = async <T extends LitElement>(tag: string, props: Partial<T> = {}): Promise<T> => {
  const element = Object.assign(document.createElement(tag) as T, props)
  document.body.append(element)
  await element.updateComplete

  return element
}

const anchorOf = (host: LitElement) => host.shadowRoot!.querySelector("a")!

// Match the core manager tests: inject a prediction hit into the real manager.
const predict = async (node: Element) => {
  // @ts-expect-error - accessing private state to inject a deterministic hit
  const entry = manager.elementEntries.get(node)
  // @ts-expect-error - accessing private prediction dispatcher for integration testing
  manager.callCallback(entry, { kind: "mouse", subType: "hover" })
  await new Promise(resolve => setTimeout(resolve, 0))
}

describe("foresight directive", () => {
  it("registers inside the shadow root and applies new options in place", async () => {
    const first = vi.fn<ForesightCallback>()
    const next = vi.fn<ForesightCallback>()
    const registered = vi.fn()
    const off = manager.on("elementRegistered", registered)
    const host = await mount<DirectiveHost>("directive-host", {
      options: { callback: first, hitSlop: 30 },
    })
    const anchor = anchorOf(host)
    expect(manager.registeredElements.has(anchor)).toBe(true)

    host.options = { callback: next, enabled: false }
    await host.updateComplete
    expect(registered).toHaveBeenCalledTimes(1)
    expect(manager.registeredElements.get(anchor)).toMatchObject({
      isEnabled: false,
      hitSlop: manager.getSnapshot().settings.defaultHitSlop,
    })

    host.options = { callback: next }
    await host.updateComplete
    await predict(anchor)
    expect(first).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledTimes(1)
    off()
  })

  it("unregisters when removed from the template or the host disconnects, and re-registers on reconnect", async () => {
    const host = await mount<DirectiveHost>("directive-host", { options: { callback: vi.fn() } })
    const anchor = anchorOf(host)

    host.remove()
    expect(manager.registeredElements.size).toBe(0)
    document.body.append(host)
    expect(manager.registeredElements.has(anchor)).toBe(true)

    host.show = false
    await host.updateComplete
    expect(manager.registeredElements.size).toBe(0)
  })

  it("throws outside an element position", () => {
    const template = html`<p>${foresight({ callback: () => {} })}</p>`
    expect(() => render(template, document.createElement("div"))).toThrow(/element position/)
  })
})

describe("ForesightController", () => {
  it("re-renders the host with each state snapshot", async () => {
    const host = await mount<ControllerHost>("controller-host", { options: { callback: vi.fn() } })
    const anchor = anchorOf(host)
    expect(host.about.state.isRegistered).toBe(true)
    expect(anchor.textContent).toBe("idle")

    await predict(anchor)
    await host.updateComplete
    expect(host.about.state.hitCount).toBe(1)
    expect(anchor.textContent).toBe("succeeded")
  })

  it("re-reads getter options on host update without re-registering", async () => {
    const registered = vi.fn()
    const off = manager.on("elementRegistered", registered)
    const host = await mount<ControllerHost>("controller-host", {
      options: { callback: vi.fn(), enabled: false },
    })

    host.options = { callback: vi.fn(), enabled: true }
    await host.updateComplete
    expect(registered).toHaveBeenCalledTimes(1)
    expect(host.about.state.isEnabled).toBe(true)
    off()
  })

  it("unregisters and stops re-rendering while disconnected, then restores on reconnect", async () => {
    const host = await mount<ControllerHost>("controller-host", { options: { callback: vi.fn() } })
    const anchor = anchorOf(host)

    host.remove()
    expect(host.about.state.isRegistered).toBe(false)
    await new Promise(resolve => setTimeout(resolve, 0))
    const renders = host.renders
    manager.register({ element: anchor, callback: vi.fn() })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(host.renders).toBe(renders)
    manager.unregister(anchor)

    document.body.append(host)
    await host.updateComplete
    expect(host.about.state.isRegistered).toBe(true)
  })
})

describe("ForesightEventController", () => {
  it("receives registrations from its own first render and stops on disconnect", async () => {
    const host = await mount<EventHost>("event-host")
    expect(host.registered).toEqual(["own"])

    host.remove()
    manager.register({ element: document.createElement("a"), callback: vi.fn(), name: "late" })
    expect(host.registered).toEqual(["own"])
  })
})
