<script lang="ts">
  import { foresight, useForesight, type ForesightOptions } from "@foresightjs/svelte"
  import { demoState, statsRows } from "../../shared/demo"
  import Rows from "../Rows.svelte"
  import SpreadButton from "../extras/SpreadButton.svelte"
  import { fromStore } from "../fromStore"

  const demo = fromStore(demoState)
  let attachmentEnabled = $state(true)

  const fixed = useForesight({ name: "fixed-options", callback: () => {} })

  const optionsA: ForesightOptions = { name: "options-a", callback: () => {} }
  const optionsB: ForesightOptions = { name: "options-b", callback: () => {} }
  let swappable = $state.raw(optionsA)
  const swapped = useForesight(() => swappable)

  const getter = useForesight(() => ({
    name: "getter",
    callback: () => {},
    reactivateAfter: demo.current.reactivateAfter,
  }))

  const spread = useForesight({ name: "through-component", callback: () => {} })

  let tasks = $state([1, 2, 3])
</script>

<main class="page">
  <h1 class="page-title">Svelte specific</h1>
  <p class="page-intro">
    The shared pages use <code>useForesight</code> with a getter. These cover the rest.
  </p>

  <section class="section">
    <div class="section-header"><h3 class="section-title">{"{@attach foresight()}"}</h3></div>
    <div class="cards">
      <article class="card">
        <h4 class="card-title">Plain options</h4>
        <button
          type="button"
          class="target size-40 bg-blue-200"
          {@attach foresight({ name: "attachment-plain", callback: () => {} })}
        >
          attachment-plain
        </button>
      </article>
      <article class="card">
        <h4 class="card-title">Getter options</h4>
        <button
          type="button"
          class="target size-40 bg-green-200"
          {@attach foresight(() => ({
            name: "attachment-getter",
            callback: () => {},
            hitSlop: { top: 20, bottom: 40, left: 20, right: 20 },
            reactivateAfter: demo.current.reactivateAfter,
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
            attachmentEnabled ? "bg-teal-200" : "bg-gray-300 text-gray-500",
          ]}
          {@attach foresight(() => ({
            name: "attachment-enabled",
            callback: () => {},
            enabled: attachmentEnabled,
          }))}
        >
          {attachmentEnabled ? "enabled" : "disabled"}
        </button>
        <button type="button" class="btn" onclick={() => (attachmentEnabled = !attachmentEnabled)}>
          enabled: {attachmentEnabled ? "on" : "off"}
        </button>
      </article>
    </div>
  </section>

  <section class="section">
    <div class="section-header"><h3 class="section-title">useForesight option forms</h3></div>
    <div class="cards">
      <article class="card">
        <h4 class="card-title">Plain object</h4>
        <button type="button" class="target size-40 bg-blue-200" {@attach fixed.attach}>
          fixed-options
        </button>
        <Rows rows={statsRows(fixed.state)} />
      </article>
      <article class="card">
        <h4 class="card-title">Swappable object</h4>
        <button type="button" class="target size-40 bg-blue-200" {@attach swapped.attach}>
          {swappable.name}
        </button>
        <Rows rows={statsRows(swapped.state)} />
        <button
          type="button"
          class="btn"
          onclick={() => (swappable = swappable === optionsA ? optionsB : optionsA)}
        >
          swap options
        </button>
      </article>
      <article class="card">
        <h4 class="card-title">Getter</h4>
        <button type="button" class="target size-40 bg-blue-200" {@attach getter.attach}>
          getter
        </button>
        <Rows rows={statsRows(getter.state)} />
        <p class="card-desc">
          Tracks reactivateAfter ({demo.current.reactivateAfter}ms) from the top bar.
        </p>
      </article>
      <article class="card">
        <h4 class="card-title">Through a component</h4>
        <SpreadButton class="target size-40 bg-rose-200" {@attach spread.attach}>
          through-component
        </SpreadButton>
        <Rows rows={statsRows(spread.state)} />
        <p class="card-desc">The attachment is spread onto the inner button.</p>
      </article>
    </div>
  </section>

  <section class="section">
    <div class="section-header">
      <h3 class="section-title">Keyed each of attachments</h3>
      <div class="flex gap-2">
        <button
          type="button"
          class="btn"
          onclick={() => (tasks = [...tasks, (tasks.at(-1) ?? 0) + 1])}
        >
          add
        </button>
        <button type="button" class="btn" onclick={() => (tasks = tasks.slice(0, -1))}>
          remove
        </button>
      </div>
    </div>
    <div class="flex flex-wrap gap-3">
      {#each tasks as task (task)}
        <button
          type="button"
          class="target size-20 bg-gray-200"
          {@attach foresight({ name: `task-${task}`, callback: () => {} })}
        >
          task {task}
        </button>
      {/each}
    </div>
  </section>
</main>
