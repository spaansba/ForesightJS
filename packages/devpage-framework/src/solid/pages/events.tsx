/** @jsxImportSource @solidjs/web */
import { createEffect, createMemo, For } from "solid-js"
import { ForesightManager, useForesightEvent } from "@foresightjs/solid"
import { EVENT_SECTIONS } from "../../shared/demo"
import {
  ALL_EVENTS,
  clearLog,
  countFocused,
  eventLog,
  focusEvent,
  logEvent,
  togglePause,
  viewEventLog,
} from "../../shared/events"
import Sections from "../Sections"
import { fromStore } from "../fromStore"

const EventsPage = () => {
  const store = fromStore(eventLog)
  const log = createMemo(() => viewEventLog(store()))
  const focused = createMemo(() => log().focused)

  for (const type of ALL_EVENTS) {
    useForesightEvent(type, logEvent)
  }

  createEffect(focused, type => ForesightManager.instance.on(type, countFocused))

  return (
    <main class="page">
      <div class="page-header">
        <h1 class="page-title">Events</h1>
        <div class="flex gap-2">
          <button type="button" class="btn" onClick={togglePause}>
            {log().paused ? "Resume" : "Pause"}
          </button>
          <button type="button" class="btn" onClick={clearLog}>
            Clear
          </button>
        </div>
      </div>
      <p class="page-intro">
        Live stream from <code>useForesightEvent</code>, one subscription per event type. Hover the
        elements below to generate events.
      </p>

      <Sections sections={EVENT_SECTIONS} />

      <div class="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <For each={log().counters} keyed={counter => counter.type}>
          {counter => (
            <div class="border border-gray-300 bg-white px-3 py-2">
              <div class="text-[10px] text-gray-500 truncate">{counter().type}</div>
              <div class={["text-lg font-semibold tabular-nums", counter().color]}>
                {counter().count}
              </div>
            </div>
          )}
        </For>
      </div>

      <div class="flex items-center gap-3 text-xs">
        <label for="focused-event">Dynamic subscription</label>
        <select
          id="focused-event"
          class="border border-gray-400 px-2 py-1"
          onChange={event => focusEvent(event.currentTarget.value)}
        >
          <For each={ALL_EVENTS}>
            {type => <option selected={type === focused()}>{type}</option>}
          </For>
        </select>
        <span class="font-mono">count since switch: {log().focusedCount}</span>
      </div>

      <p class="text-xs text-gray-400">{log().status}</p>
      <div class="h-125 overflow-y-auto font-mono text-[11px] border border-gray-300 bg-white">
        <For each={log().entries} fallback={<p class="p-4 text-gray-400">No events yet.</p>}>
          {entry => (
            <div class="flex gap-3 px-3 py-1 border-b border-gray-100">
              <span class="text-gray-400 shrink-0 w-20 tabular-nums">{entry.time}</span>
              <span class={["shrink-0 w-48", entry.color]}>{entry.type}</span>
              <span class="text-gray-700 truncate">{entry.summary}</span>
            </div>
          )}
        </For>
      </div>
    </main>
  )
}

export default EventsPage
