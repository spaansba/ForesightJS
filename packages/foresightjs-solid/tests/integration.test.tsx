import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { createMemo, createSignal, createStore, flush, Loading, Show } from "solid-js"
import { render } from "@solidjs/web"
import {
  ForesightManager,
  type ElementRegisteredEvent,
  type ForesightCallback,
  type ForesightElementState,
  type ForesightOptions,
} from "js.foresight"
import { foresight, useForesight, useForesightEvent } from "../src"

type HarnessProps = {
  callback: ForesightCallback
  options?: Partial<ForesightOptions>
  onRegistered?: (event: ElementRegisteredEvent) => void
}

const Controls = (props: { toggle: () => void; rekey: () => void }) => (
  <>
    <button onClick={() => props.toggle()}>toggle</button>
    <button onClick={() => props.rekey()}>rekey</button>
  </>
)

const HookHarness = (props: HarnessProps) => {
  const [shown, setShown] = createSignal(true)
  const [key, setKey] = createSignal(1)
  const about = useForesight(() => ({ ...props.options, callback: props.callback }))
  useForesightEvent("elementRegistered", event => props.onRegistered?.(event))

  return (
    <>
      <Controls toggle={() => setShown(s => !s)} rekey={() => setKey(k => k + 1)} />
      <Show when={shown()}>
        <Show when={key()} keyed>
          {k => (
            <a href="/about" data-key={k} ref={about.ref()}>
              About
            </a>
          )}
        </Show>
      </Show>
      <output>{JSON.stringify(about.state())}</output>
    </>
  )
}

const DirectiveHarness = (props: HarnessProps) => {
  const [shown, setShown] = createSignal(true)
  const [key, setKey] = createSignal(1)
  const options = () => ({ ...props.options, callback: props.callback })

  return (
    <>
      <Controls toggle={() => setShown(s => !s)} rekey={() => setKey(k => k + 1)} />
      <Show when={shown()}>
        <Show when={key()} keyed>
          {k => (
            <a href="/about" data-key={k} ref={foresight(options)}>
              About
            </a>
          )}
        </Show>
      </Show>
    </>
  )
}

const Shared = (props: { first: boolean; second: boolean }) => {
  const shared = useForesight({ callback: () => {} })

  return (
    <>
      <Show when={props.first}>
        <a id="first" ref={shared.ref()} />
      </Show>
      <Show when={props.second}>
        <a id="second" ref={shared.ref()} />
      </Show>
      <output>{JSON.stringify(shared.state())}</output>
    </>
  )
}

const EventsOnMount = () => {
  const [count, setCount] = createSignal(0)
  useForesightEvent("elementRegistered", () => setCount(c => c + 1))

  return (
    <>
      <a ref={foresight({ callback: () => {} })} />
      <a ref={foresight({ callback: () => {} })} />
      <output>{count()}</output>
    </>
  )
}

let manager: ForesightManager
const disposers: (() => void)[] = []
const warn = vi.spyOn(console, "warn")
const error = vi.spyOn(console, "error")

beforeEach(async () => {
  manager = ForesightManager.initialize({
    enableTabPrediction: false,
    enableScrollPrediction: false,
  })
  warn.mockClear()
  error.mockClear()
  await new Promise(resolve => setTimeout(resolve, 10))
})

afterEach(() => {
  for (const dispose of disposers.splice(0)) {
    dispose()
  }

  for (const element of manager.registeredElements.keys()) {
    manager.unregister(element)
  }

  document.body.innerHTML = ""
  expect(warn).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})

const settle = async () => {
  flush()
  await new Promise(resolve => setTimeout(resolve, 0))
  flush()
}

const mount = async (code: Parameters<typeof render>[0]) => {
  const container = document.body.appendChild(document.createElement("div"))
  const dispose = render(code, container)
  disposers.push(dispose)
  await settle()

  return () => {
    disposers.splice(disposers.indexOf(dispose), 1)
    dispose()
  }
}

const snapshot = (): ForesightElementState =>
  JSON.parse(document.querySelector("output")!.textContent!)

const click = async (index: number) => {
  document.querySelectorAll("button")[index].click()
  await settle()
}

// Match the core manager tests: inject a prediction hit into the real manager.
// Pointer geometry and observer timing are exercised by the core predictor tests.
const predict = async (node: Element) => {
  // @ts-expect-error - accessing private state to inject a deterministic hit
  const entry = manager.elementEntries.get(node)
  // @ts-expect-error - accessing private prediction dispatcher for integration testing
  manager.callCallback(entry, { kind: "mouse", subType: "hover" })
  await new Promise(resolve => setTimeout(resolve, 0))
  flush()
}

for (const [mode, Harness] of [
  ["hook", HookHarness],
  ["directive", DirectiveHarness],
] as const) {
  describe(mode, () => {
    it("registers once and unregisters on owner disposal", async () => {
      const dispose = await mount(() => <Harness callback={vi.fn()} />)
      const anchor = document.querySelector("a")!
      expect(manager.registeredElements.has(anchor)).toBe(true)
      expect(manager.registeredElements.size).toBe(1)
      dispose()
      expect(manager.registeredElements.size).toBe(0)
    })

    it("replaces reactive options including omitted defaults without reregistering", async () => {
      const [props, setProps] = createStore<HarnessProps>({
        callback: vi.fn(),
        options: { enabled: false, hitSlop: 30, reactivateAfter: 2000 },
      })
      const registered = vi.fn()
      const off = manager.on("elementRegistered", registered)
      await mount(() => <Harness {...props} />)
      setProps(p => {
        p.options = { enabled: true }
      })
      await settle()
      expect(registered).toHaveBeenCalledTimes(1)
      expect(manager.registeredElements.get(document.querySelector("a")!)).toMatchObject({
        isEnabled: true,
        reactivateAfter: Infinity,
        hitSlop: manager.getSnapshot().settings.defaultHitSlop,
      })
      off()
      if (mode === "hook") {
        expect(snapshot().isEnabled).toBe(true)
        expect(snapshot().reactivateAfter).toBe(null) // JSON serializes Infinity as null.
        expect(snapshot().hitSlop).toEqual(manager.getSnapshot().settings.defaultHitSlop)
      }
    })

    it("calls the latest callback and cleans up removed and keyed elements", async () => {
      const first = vi.fn<ForesightCallback>()
      const next = vi.fn<ForesightCallback>()
      const [props, setProps] = createStore<HarnessProps>({ callback: first })
      await mount(() => <Harness {...props} />)
      setProps(p => {
        p.callback = next
      })
      await settle()
      const oldAnchor = document.querySelector("a")!
      await predict(oldAnchor)
      expect(first).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalledTimes(1)
      await click(1)
      expect(manager.registeredElements.has(oldAnchor)).toBe(false)
      expect(document.querySelector("a")).not.toBe(oldAnchor)
      await predict(document.querySelector("a")!)
      expect(next).toHaveBeenCalledTimes(2)
      await click(0)
      expect(manager.registeredElements.size).toBe(0)
      await click(0)
      expect(manager.registeredElements.size).toBe(1)
    })
  })
}

it("publishes snapshots through prediction and completion", async () => {
  await mount(() => <HookHarness callback={vi.fn()} />)
  expect(snapshot().isRegistered).toBe(true)
  expect(snapshot().lifecycle).toBe("attached")
  expect(snapshot().status).toBe("idle")
  await predict(document.querySelector("a")!)
  expect(snapshot().status).toBe("succeeded")
  expect(snapshot().hitCount).toBe(1)
  await click(0)
  expect(snapshot().isRegistered).toBe(false)
})

it("stops manager event subscriptions on owner disposal", async () => {
  const callback = vi.fn()
  const onRegistered = vi.fn()
  const dispose = await mount(() => <HookHarness callback={callback} onRegistered={onRegistered} />)
  manager.register({ element: document.createElement("a"), callback })
  expect(onRegistered).toHaveBeenCalledTimes(2)
  dispose()
  manager.register({ element: document.createElement("a"), callback })
  expect(onRegistered).toHaveBeenCalledTimes(2)
})

it("receives registrations from its own first render", async () => {
  const registered = vi.fn()
  const off = manager.on("elementRegistered", registered)
  await mount(() => <EventsOnMount />)
  expect(document.querySelector("output")!.textContent).toBe("2")
  expect(registered).toHaveBeenCalledTimes(2)
  off()
})

it("suppresses disabled callbacks and reacts when enabled", async () => {
  const callback = vi.fn()
  const [props, setProps] = createStore<HarnessProps>({ callback, options: { enabled: false } })
  await mount(() => <HookHarness {...props} />)
  const anchor = document.querySelector("a")!
  expect(snapshot().isEnabled).toBe(false)
  await predict(anchor)
  expect(callback).not.toHaveBeenCalled()
  setProps(p => {
    p.options = { enabled: true }
  })
  await settle()
  await predict(anchor)
  expect(callback).toHaveBeenCalledTimes(1)
})

it("tracks an async callback and ignores its completion after removal", async () => {
  let complete!: () => void
  const callback = () =>
    new Promise<void>(resolve => {
      complete = resolve
    })
  await mount(() => <HookHarness callback={callback} />)
  await predict(document.querySelector("a")!)
  expect(snapshot().status).toBe("running")
  await click(0)
  expect(snapshot().isRegistered).toBe(false)
  complete()
  await new Promise(resolve => setTimeout(resolve, 0))
  await settle()
  expect(snapshot().isRegistered).toBe(false)
  expect(snapshot().status).toBe("idle")
})

it("reflects callback failures in the snapshot", async () => {
  const callback = async () => {
    throw new Error("preload failed")
  }
  await mount(() => <HookHarness callback={callback} />)
  await predict(document.querySelector("a")!)
  expect(snapshot().error).toBe("preload failed")
  expect(snapshot().status).toBe("failed")
  expect(error).toHaveBeenCalledWith("Error in callback for element About:", expect.any(Error))
  error.mockClear()
})

it("does not patch an element unregistered externally", async () => {
  const [props, setProps] = createStore<HarnessProps>({ callback: vi.fn() })
  await mount(() => <HookHarness {...props} />)
  manager.unregister(document.querySelector("a")!)
  setProps(p => {
    p.options = { enabled: false }
  })
  expect(() => flush()).not.toThrow()
})

it("follows the latest attached element and ignores the detached one", async () => {
  const [props, setProps] = createStore({ first: true, second: false })
  await mount(() => <Shared {...props} />)
  const first = document.querySelector("#first")!
  const firstId = snapshot().id

  setProps(p => {
    p.second = true
  })
  await settle()
  const secondId = snapshot().id
  expect(secondId).not.toBe(firstId)

  setProps(p => {
    p.first = false
  })
  await settle()
  expect(manager.registeredElements.has(first)).toBe(false)
  expect(snapshot().id).toBe(secondId)
  expect(snapshot().isRegistered).toBe(true)

  setProps(p => {
    p.second = false
  })
  await settle()
  expect(snapshot().isRegistered).toBe(false)
})

it("lets event listeners write signals while elements unmount", async () => {
  const Counter = () => {
    const [shown, setShown] = createSignal(true)
    const [count, setCount] = createSignal(0)
    useForesightEvent("elementUnregistered", () => setCount(c => c + 1))

    return (
      <>
        <button onClick={() => setShown(false)}>hide</button>
        <Show when={shown()}>
          <a ref={foresight({ callback: () => {} })} />
        </Show>
        <output>{count()}</output>
      </>
    )
  }
  await mount(() => <Counter />)
  await click(0)
  expect(document.querySelector("output")!.textContent).toBe("1")
})

it("registers with options from an async memo once it resolves", async () => {
  const AsyncOptions = () => {
    const name = createMemo(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
      return "async-name"
    })

    return (
      <Loading fallback={<span />}>
        <a ref={foresight(() => ({ callback: () => {}, name: name() }))} />
      </Loading>
    )
  }
  await mount(() => <AsyncOptions />)
  await settle()
  expect(manager.registeredElements.get(document.querySelector("a")!)?.name).toBe("async-name")
})

it("keeps the registration when a spreading component re-renders other props", async () => {
  const Link = (props: { class: string; ref?: (element: Element) => void }) => <a {...props} />
  const [cls, setCls] = createSignal("a")
  const registered = vi.fn()
  const off = manager.on("elementRegistered", registered)
  await mount(() => <Link class={cls()} ref={foresight({ callback: () => {} })} />)
  setCls("b")
  await settle()
  expect(document.querySelector("a")!.className).toBe("b")
  expect(registered).toHaveBeenCalledTimes(1)
  off()
})

it("reactivates a settled element", async () => {
  const Reactivate = () => {
    const about = useForesight({ callback: () => {} })

    return (
      <>
        <button onClick={() => about.reactivate()}>reactivate</button>
        <a ref={about.ref()} />
        <output>{JSON.stringify(about.state())}</output>
      </>
    )
  }
  await mount(() => <Reactivate />)
  await predict(document.querySelector("a")!)
  expect(snapshot().status).toBe("succeeded")
  await click(0)
  expect(snapshot().status).toBe("idle")
})
