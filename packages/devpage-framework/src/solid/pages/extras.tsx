/** @jsxImportSource @solidjs/web */
import { createSignal, For } from "solid-js"
import { foresight, useForesight, type ForesightOptions } from "@foresightjs/solid"
import { demoState, statsRows } from "../../shared/demo"
import Rows from "../Rows"
import SpreadButton from "../extras/SpreadButton"
import { fromStore } from "../fromStore"

const optionsA: ForesightOptions = { name: "options-a", callback: () => {} }
const optionsB: ForesightOptions = { name: "options-b", callback: () => {} }

const ExtrasPage = () => {
  const demo = fromStore(demoState)
  const [directiveEnabled, setDirectiveEnabled] = createSignal(true)

  const fixed = useForesight({ name: "fixed-options", callback: () => {} })

  const [swappable, setSwappable] = createSignal(optionsA)
  const swapped = useForesight(swappable)

  const getter = useForesight(() => ({
    name: "getter",
    callback: () => {},
    reactivateAfter: demo().reactivateAfter,
  }))

  const spread = useForesight({ name: "through-component", callback: () => {} })
  const spreadRef = spread.ref()

  const [tasks, setTasks] = createSignal([1, 2, 3])

  return (
    <main class="page">
      <h1 class="page-title">Solid specific</h1>
      <p class="page-intro">
        The shared pages use <code>useForesight</code> with an accessor. These cover the rest.
      </p>

      <section class="section">
        <div class="section-header">
          <h3 class="section-title">{"ref={foresight()}"}</h3>
        </div>
        <div class="cards">
          <article class="card">
            <h4 class="card-title">Plain options</h4>
            <button
              type="button"
              class="target size-40 bg-blue-200"
              ref={foresight({ name: "directive-plain", callback: () => {} })}
            >
              directive-plain
            </button>
          </article>
          <article class="card">
            <h4 class="card-title">Accessor options</h4>
            <button
              type="button"
              class="target size-40 bg-green-200"
              ref={foresight(() => ({
                name: "directive-accessor",
                callback: () => {},
                hitSlop: { top: 20, bottom: 40, left: 20, right: 20 },
                reactivateAfter: demo().reactivateAfter,
              }))}
            >
              asymmetric hitSlop
            </button>
          </article>
          <article class="card">
            <h4 class="card-title">Reactive enabled</h4>
            <button
              type="button"
              class={[
                "target size-40",
                directiveEnabled() ? "bg-teal-200" : "bg-gray-300 text-gray-500",
              ]}
              ref={foresight(() => ({
                name: "directive-enabled",
                callback: () => {},
                enabled: directiveEnabled(),
              }))}
            >
              {directiveEnabled() ? "enabled" : "disabled"}
            </button>
            <button type="button" class="btn" onClick={() => setDirectiveEnabled(on => !on)}>
              enabled: {directiveEnabled() ? "on" : "off"}
            </button>
          </article>
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h3 class="section-title">useForesight option forms</h3>
        </div>
        <div class="cards">
          <article class="card">
            <h4 class="card-title">Plain object</h4>
            <button type="button" class="target size-40 bg-blue-200" ref={fixed.ref()}>
              fixed-options
            </button>
            <Rows rows={statsRows(fixed.state())} />
          </article>
          <article class="card">
            <h4 class="card-title">Swappable object</h4>
            <button type="button" class="target size-40 bg-blue-200" ref={swapped.ref()}>
              {swappable().name}
            </button>
            <Rows rows={statsRows(swapped.state())} />
            <button
              type="button"
              class="btn"
              onClick={() => setSwappable(current => (current === optionsA ? optionsB : optionsA))}
            >
              swap options
            </button>
          </article>
          <article class="card">
            <h4 class="card-title">Accessor</h4>
            <button type="button" class="target size-40 bg-blue-200" ref={getter.ref()}>
              getter
            </button>
            <Rows rows={statsRows(getter.state())} />
            <p class="card-desc">
              Tracks reactivateAfter ({demo().reactivateAfter}ms) from the top bar.
            </p>
          </article>
          <article class="card">
            <h4 class="card-title">Through a component</h4>
            <SpreadButton class="target size-40 bg-rose-200" ref={spreadRef}>
              through-component
            </SpreadButton>
            <Rows rows={statsRows(spread.state())} />
            <p class="card-desc">The ref is spread onto the inner button.</p>
          </article>
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h3 class="section-title">Keyed For of refs</h3>
          <div class="flex gap-2">
            <button
              type="button"
              class="btn"
              onClick={() => setTasks(list => [...list, (list.at(-1) ?? 0) + 1])}
            >
              add
            </button>
            <button type="button" class="btn" onClick={() => setTasks(list => list.slice(0, -1))}>
              remove
            </button>
          </div>
        </div>
        <div class="flex flex-wrap gap-3">
          <For each={tasks()}>
            {task => (
              <button
                type="button"
                class="target size-20 bg-gray-200"
                ref={foresight({ name: `task-${task}`, callback: () => {} })}
              >
                task {task}
              </button>
            )}
          </For>
        </div>
      </section>
    </main>
  )
}

export default ExtrasPage
