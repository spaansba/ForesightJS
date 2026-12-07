<script lang="ts">
  import { useForesight, type ForesightOptions } from "@foresightjs/svelte"
  import { reactivateAfter, sleep } from "../controls"
  import TargetCard from "../components/TargetCard.svelte"
  import ListItem, { type Item } from "../components/ListItem.svelte"
  import ForesightButton from "../components/ForesightButton.svelte"
  import ForesightStats from "../components/ForesightStats.svelte"

  const fixed = useForesight({
    name: "fixed-options",
    callback: () => console.log("Fixed options prefetch"),
  })

  const optionsA: ForesightOptions = {
    name: "options-a",
    callback: () => console.log("A prefetch"),
  }
  const optionsB: ForesightOptions = {
    name: "options-b",
    callback: () => console.log("B prefetch"),
  }
  let currentOptions = $state.raw(optionsA)
  const swappable = useForesight(() => ({
    ...currentOptions,
    reactivateAfter: reactivateAfter.current,
  }))

  const getter = useForesight(() => ({
    name: "getter",
    callback: () => console.log("Getter prefetch"),
    reactivateAfter: reactivateAfter.current,
  }))

  let enabled = $state(true)
  const enabledToggle = useForesight(() => ({
    name: "enabled-toggle",
    callback: () => console.log("Enabled-toggle prefetch"),
    enabled,
  }))

  let hitSlop = $state(20)
  const hitSlopToggle = useForesight(() => ({
    name: "hit-slop-toggle",
    callback: () => console.log("HitSlop-toggle prefetch"),
    hitSlop,
  }))

  const composed = useForesight({
    name: "through-component",
    callback: () => console.log("Component attachment prefetch"),
  })

  let items = $state.raw<Item[]>([
    {
      name: "prefetch-route",
      label: "Prefetch route",
      color: "bg-blue-500 hover:bg-blue-600",
      callback: () => sleep(100).then(() => console.log("Prefetched /dashboard route bundle")),
    },
    {
      name: "preload-image",
      label: "Preload image",
      color: "bg-emerald-500 hover:bg-emerald-600",
      callback: () => sleep(300).then(() => console.log("Preloaded hero-banner.webp")),
    },
    {
      name: "warm-api",
      label: "Warm API cache",
      color: "bg-violet-500 hover:bg-violet-600",
      callback: () => sleep(500).then(() => console.log("Warmed /api/user/profile cache")),
    },
  ])
  let nextId = 4

  const addItem = () => {
    const id = nextId++
    const delayMs = 200 + Math.round(Math.random() * 800)
    items = [
      ...items,
      {
        name: `task-${id}`,
        label: `Task ${id} (${delayMs}ms)`,
        color: "bg-gray-500 hover:bg-gray-600",
        callback: () => sleep(delayMs).then(() => console.log(`Task ${id} done in ${delayMs}ms`)),
      },
    ]
  }

  const removeItem = () => {
    if (items.length > 1) {
      items = items.slice(0, -1)
    }
  }
</script>

<div class="max-w-6xl mx-auto px-6 py-8">
  <h1 class="text-xl font-semibold mb-1">useForesight</h1>
  <p class="mb-8 text-sm text-gray-600">
    Pass a plain options object or a getter. Attach with
    <code>{"{@attach target.elementRef}"}</code> and read <code>target.state</code>.
  </p>

  <section class="border-t border-gray-300 py-8 flex flex-wrap gap-x-6 gap-y-8">
    <TargetCard title="Fixed options" description="Pass a plain options object." target={fixed} />

    <TargetCard
      title="Swappable options"
      description={`Swap the entire options object. name: ${currentOptions.name}`}
      target={swappable}
    >
      <button
        type="button"
        class="text-xs px-2 py-1 border border-gray-300 hover:bg-gray-100"
        onclick={() => (currentOptions = currentOptions === optionsA ? optionsB : optionsA)}
      >
        Swap options
      </button>
    </TargetCard>

    <TargetCard
      title="Getter options"
      description={`Deps tracked automatically. reactivateAfter: ${reactivateAfter.current}ms (top bar)`}
      target={getter}
    />

    <TargetCard
      title="Enabled toggle"
      description="Toggle enabled to control registration."
      target={enabledToggle}
      color={enabled ? "bg-teal-400 hover:bg-teal-500" : "bg-gray-300 text-gray-500!"}
      label={enabled ? "Hover to predict" : "Disabled"}
    >
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={() => (enabled = !enabled)}
      >
        enabled: {enabled ? "on" : "off"}
      </button>
    </TargetCard>

    <TargetCard
      title="Dynamic hitSlop"
      description="Toggle hitSlop to grow the hitbox in place."
      target={hitSlopToggle}
      color="bg-indigo-400 hover:bg-indigo-500"
      label={`hitSlop: ${hitSlop}px`}
    >
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={() => (hitSlop = hitSlop === 20 ? 100 : 20)}
      >
        hitSlop: {hitSlop}px
      </button>
    </TargetCard>

    <article class="flex flex-col items-start gap-3 w-56">
      <h4 class="text-sm font-medium">Through a component</h4>
      <p class="text-xs text-gray-500">
        The attachment is spread onto the button inside <code>ForesightButton</code>.
      </p>
      <ForesightButton
        class="flex items-center justify-center size-40 text-white text-sm font-medium bg-rose-500 hover:bg-rose-600"
        {@attach composed.elementRef}
      >
        Hover to predict
      </ForesightButton>
      <ForesightStats state={composed.state} />
    </article>
  </section>

  <h2 class="text-lg font-medium mt-8 mb-2">Dynamic list</h2>
  <p class="mb-4 text-sm text-gray-600">One useForesight per keyed item component.</p>
  <div class="border-t border-gray-300 py-8">
    <div class="flex gap-2 mb-4">
      <button
        type="button"
        class="px-3 py-1.5 text-xs border border-gray-300 hover:bg-gray-100"
        onclick={addItem}
      >
        Add item
      </button>
      <button
        type="button"
        class="px-3 py-1.5 text-xs border border-gray-300 hover:bg-gray-100"
        onclick={removeItem}
      >
        Remove item
      </button>
      <span class="self-center text-xs text-gray-500">{items.length} items</span>
    </div>
    <section class="flex flex-wrap gap-x-6 gap-y-8">
      {#each items as item (item.name)}
        <ListItem {item} />
      {/each}
    </section>
  </div>
</div>
