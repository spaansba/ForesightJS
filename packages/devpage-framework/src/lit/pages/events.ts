import { html } from "lit"
import { classMap } from "lit/directives/class-map.js"
import { repeat } from "lit/directives/repeat.js"
import { ForesightEventController } from "@foresightjs/lit"
import { EVENT_SECTIONS, demoState, viewSections } from "../../shared/demo"
import {
  ALL_EVENTS,
  clearLog,
  countFocused,
  eventLog,
  focusEvent,
  logEvent,
  togglePause,
  viewEventLog,
  type LoggedEvent,
} from "../../shared/events"
import { LightElement, StoreController, define } from "../base"
import { sections } from "../ui"

class EventsPage extends LightElement {
  readonly #demo = new StoreController(this, demoState)
  readonly #log = new StoreController(this, eventLog)
  #focused?: ForesightEventController<LoggedEvent>
  #focusedType?: LoggedEvent

  constructor() {
    super()
    for (const type of ALL_EVENTS) {
      new ForesightEventController(this, type, logEvent)
    }
  }

  // Event controllers are fixed to one type. Swap the controller to follow the select.
  override willUpdate() {
    const { focused } = this.#log.value
    if (focused === this.#focusedType) {
      return
    }

    if (this.#focused) {
      this.#focused.hostDisconnected()
      this.removeController(this.#focused)
    }

    this.#focusedType = focused
    this.#focused = new ForesightEventController(this, focused, countFocused)
  }

  override render() {
    const log = viewEventLog(this.#log.value)

    return html`
      <main class="page">
        <div class="page-header">
          <h1 class="page-title">Events</h1>
          <div class="flex gap-2">
            <button type="button" class="btn" @click=${togglePause}>
              ${log.paused ? "Resume" : "Pause"}
            </button>
            <button type="button" class="btn" @click=${clearLog}>Clear</button>
          </div>
        </div>
        <p class="page-intro">
          Live stream from <code>ForesightEventController</code>, one controller per event type.
          Hover the elements below to generate events.
        </p>

        ${sections(viewSections(EVENT_SECTIONS, this.#demo.value))}

        <div class="grid grid-cols-2 sm:grid-cols-6 gap-3">
          ${repeat(
            log.counters,
            counter => counter.type,
            counter => html`
              <div class="border border-gray-300 bg-white px-3 py-2">
                <div class="text-[10px] text-gray-500 truncate">${counter.type}</div>
                <div class="text-lg font-semibold tabular-nums ${counter.color}">
                  ${counter.count}
                </div>
              </div>
            `
          )}
        </div>

        <div class="flex items-center gap-3 text-xs">
          <label for="focused-event">Dynamic subscription</label>
          <select
            id="focused-event"
            class="border border-gray-400 px-2 py-1"
            .value=${log.focused}
            @change=${(event: Event) => focusEvent((event.currentTarget as HTMLSelectElement).value)}
          >
            ${ALL_EVENTS.map(type => html`<option>${type}</option>`)}
          </select>
          <span class="font-mono">count since switch: ${log.focusedCount}</span>
        </div>

        <p class="text-xs text-gray-400">${log.status}</p>
        <div class="h-125 overflow-y-auto font-mono text-[11px] border border-gray-300 bg-white">
          ${
            log.entries.length
              ? repeat(
                  log.entries,
                  entry => entry.id,
                  entry => html`
                    <div class="flex gap-3 px-3 py-1 border-b border-gray-100">
                      <span class="text-gray-400 shrink-0 w-20 tabular-nums">${entry.time}</span>
                      <span class=${classMap({ "shrink-0 w-48": true, [entry.color]: true })}
                        >${entry.type}</span
                      >
                      <span class="text-gray-700 truncate">${entry.summary}</span>
                    </div>
                  `
                )
              : html`<p class="p-4 text-gray-400">No events yet.</p>`
          }
        </div>
      </main>
    `
  }
}
define("lit-page-events", EventsPage)
