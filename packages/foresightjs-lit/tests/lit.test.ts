import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { LitElement, html, nothing, render, type RootPart } from "lit"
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

class SwapHost extends LitElement {
  static override properties = { second: { attribute: false } }
  declare second: boolean
  readonly target = new ForesightController(this, { callback: () => {} })

  constructor() {
    super()
    this.second = false
  }

  override render() {
    return this.second
      ? html`<button ${this.target.attach}>second</button>`
      : html`<a ${this.target.attach}>first</a>`
  }
}
customElements.define("swap-host", SwapHost)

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

  it("waits for a disconnected part to connect before registering", () => {
    const container = document.createElement("div")
    document.body.append(container)
    const part: RootPart = render(html`<a ${foresight({ callback: () => {} })}></a>`, container, {
      isConnected: false,
    })
    const anchor = container.querySelector("a")!
    expect(manager.registeredElements.has(anchor)).toBe(false)

    part.setConnected(true)
    expect(manager.registeredElements.has(anchor)).toBe(true)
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

describe("ForesightController edge cases", () => {
  it("follows attach to a new element when the template swaps it", async () => {
    const host = await mount<SwapHost>("swap-host")
    const first = anchorOf(host)

    host.second = true
    await host.updateComplete
    const second = host.shadowRoot!.querySelector("button")!
    expect(manager.registeredElements.has(first)).toBe(false)
    expect(manager.registeredElements.has(second)).toBe(true)
    expect(host.target.state.isRegistered).toBe(true)
  })

  it("does not re-render a host removed before its first update completes", async () => {
    class RemovedHost extends ControllerHost {
      override firstUpdated() {
        this.remove()
      }
    }
    customElements.define("removed-host", RemovedHost)
    const host = await mount<RemovedHost>("removed-host", { options: { callback: vi.fn() } })
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(host.isConnected).toBe(false)
    expect(host.renders).toBe(1)
  })

  it("re-arms a settled element with reactivate", async () => {
    const host = await mount<ControllerHost>("controller-host", { options: { callback: vi.fn() } })
    await predict(anchorOf(host))
    expect(host.about.state.status).toBe("succeeded")

    host.about.reactivate()
    expect(host.about.state.status).toBe("idle")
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
