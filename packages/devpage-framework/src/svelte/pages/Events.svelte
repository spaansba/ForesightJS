<script lang="ts">
  import { useForesight, useForesightEvent, type ForesightEvent } from "@foresightjs/svelte"
  import { reactivateAfter, sleep } from "../controls"
  import EventTarget from "../components/EventTarget.svelte"
  import {
    ALL_EVENTS,
    EVENT_COLORS,
    MAX_LOG_ENTRIES,
    formatHitType,
    summarizeEvent,
    type EventLogEntry,
  } from "../../shared/foresightEvents"

  let entries = $state.raw<EventLogEntry[]>([])
  let isPaused = $state(false)
  let nextId = 0

  for (const type of ALL_EVENTS) {
    useForesightEvent(type, event => {
      if (isPaused) {
        return
      }

      const entry = {
        id: nextId++,
        type: event.type,
        timestamp: Date.now(),
        summary: summarizeEvent(event),
      }
      entries = [entry, ...entries].slice(0, MAX_LOG_ENTRIES)
    })
  }

  const counts = $derived(
    entries.reduce<Partial<Record<ForesightEvent, number>>>((acc, entry) => {
      acc[entry.type] = (acc[entry.type] ?? 0) + 1

      return acc
    }, {})
  )

  let callbackHref = $state<string>()
  let hit = $state<string>()
  let toggleableMounted = $state(true)

  const fast = useForesight(() => ({
    name: "fast-callback",
    meta: { href: "/events#fast-callback" },
    hitSlop: 20,
    reactivateAfter: reactivateAfter.current,
    callback: async (state, { hitType }) => {
      callbackHref = state.meta.href as string | undefined
      hit = formatHitType(hitType)
      await sleep(50)
    },
  }))

  const slow = useForesight(() => ({
    name: "slow-callback",
    hitSlop: 20,
    reactivateAfter: reactivateAfter.current,
    callback: () => sleep(1500),
  }))

  const error = useForesight(() => ({
    name: "error-callback",
    hitSlop: 20,
    reactivateAfter: reactivateAfter.current,
    callback: async () => {
      throw new Error("Intentional error")
    },
  }))

  const toggle = useForesight({ name: "toggleable", hitSlop: 20, callback: () => {} })
</script>

<div class="max-w-6xl mx-auto px-6 py-8 space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-semibold">Events</h1>
    <div class="flex gap-2">
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={() => (isPaused = !isPaused)}
      >
        {isPaused ? "Resume" : "Pause"}
      </button>
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={() => (entries = [])}
      >
        Clear
      </button>
    </div>
  </div>

  <p class="text-sm text-gray-600">
    Live event stream from
    <code class="text-xs bg-gray-100 px-1 py-0.5">useForesightEvent</code>. Each event type is a
    separate subscription. Hover over the elements below to generate events.
  </p>

  <div class="border border-gray-300 bg-white p-4 space-y-3">
    <h2 class="text-sm font-medium text-gray-900">Interactive elements</h2>
    <div class="flex flex-wrap gap-6">
      <EventTarget label="Fast callback" color="bg-green-200" target={fast}>
        <div>meta.href: {fast.state.meta.href ?? "waiting"}</div>
        <div>callback href: {callbackHref ?? "waiting"}</div>
        <div>hitType: {hit ?? "waiting"}</div>
      </EventTarget>
      <EventTarget label="Slow callback" color="bg-amber-200" target={slow} />
      <EventTarget label="Error callback" color="bg-red-200" target={error} />

      <div class="flex flex-col items-center gap-2 w-56">
        {#if toggleableMounted}
          <button
            type="button"
            class="w-28 h-28 flex items-center justify-center text-xs font-medium text-gray-800 border border-gray-300 bg-blue-200 cursor-default select-none"
            {@attach toggle.attach}
          >
            Toggleable
          </button>
        {:else}
          <div
            class="w-28 h-28 flex items-center justify-center text-xs text-gray-400 border border-dashed border-gray-300"
          >
            unmounted
          </div>
        {/if}
        <button
          type="button"
          class="px-2 py-1 text-[10px] border border-gray-400 text-gray-700 hover:bg-gray-100"
          onclick={() => (toggleableMounted = !toggleableMounted)}
        >
          {toggleableMounted ? "Unmount" : "Mount"}
        </button>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
    {#each ALL_EVENTS as event (event)}
      <div class="border border-gray-300 bg-white px-3 py-2">
        <div class="text-[10px] text-gray-500 truncate">{event}</div>
        <div class={["text-lg font-semibold tabular-nums", EVENT_COLORS[event] ?? "text-gray-600"]}>
          {counts[event] ?? 0}
        </div>
      </div>
    {/each}
  </div>

  <div>
    <div class="flex items-center justify-between mb-2">
      <span class="text-xs text-gray-400">{entries.length} / {MAX_LOG_ENTRIES} events logged</span>
    </div>
    <div class="h-[500px] overflow-y-auto font-mono text-[11px] border border-gray-300 bg-white">
      {#each entries as entry (entry.id)}
        <div class="flex gap-3 px-3 py-1 border-b border-gray-100 hover:bg-gray-50">
          <span class="text-gray-400 shrink-0 w-20 tabular-nums">
            {new Date(entry.timestamp).toLocaleTimeString()}
          </span>
          <span class={["shrink-0 w-48", EVENT_COLORS[entry.type] ?? "text-gray-600"]}>
            {entry.type}
          </span>
          <span class="text-gray-700 truncate">{entry.summary}</span>
        </div>
      {:else}
        <p class="p-4 text-gray-400 text-xs">
          No events yet. Hover over the elements above to see events appear here.
        </p>
      {/each}
    </div>
  </div>
</div>
