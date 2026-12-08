import { ChangeDetectionStrategy, Component, computed } from "@angular/core"
import { injectForesightEvent } from "@foresightjs/angular"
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
import { SectionsComponent, injectStore } from "../ui"

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionsComponent],
  template: `
    <main class="page">
      <div class="page-header">
        <h1 class="page-title">Events</h1>
        <div class="flex gap-2">
          <button type="button" class="btn" (click)="togglePause()">
            {{ log().paused ? "Resume" : "Pause" }}
          </button>
          <button type="button" class="btn" (click)="clearLog()">Clear</button>
        </div>
      </div>
      <p class="page-intro">
        Live stream from <code>injectForesightEvent</code>, one subscription per event type. Hover
        the elements below to generate events.
      </p>

      <app-sections [sections]="sections" />

      <div class="grid grid-cols-2 sm:grid-cols-6 gap-3">
        @for (counter of log().counters; track counter.type) {
          <div class="border border-gray-300 bg-white px-3 py-2">
            <div class="text-[10px] text-gray-500 truncate">{{ counter.type }}</div>
            <div class="text-lg font-semibold tabular-nums" [class]="counter.color">
              {{ counter.count }}
            </div>
          </div>
        }
      </div>

      <div class="flex items-center gap-3 text-xs">
        <label for="focused-event">Dynamic subscription</label>
        <select
          id="focused-event"
          class="border border-gray-400 px-2 py-1"
          [value]="log().focused"
          (change)="focusEvent($any($event.target).value)"
        >
          @for (type of allEvents; track type) {
            <option [value]="type">{{ type }}</option>
          }
        </select>
        <span class="font-mono">count since switch: {{ log().focusedCount }}</span>
      </div>

      <p class="text-xs text-gray-400">{{ log().status }}</p>
      <div class="h-125 overflow-y-auto font-mono text-[11px] border border-gray-300 bg-white">
        @for (entry of log().entries; track entry.id) {
          <div class="flex gap-3 px-3 py-1 border-b border-gray-100">
            <span class="text-gray-400 shrink-0 w-20 tabular-nums">{{ entry.time }}</span>
            <span class="shrink-0 w-48" [class]="entry.color">{{ entry.type }}</span>
            <span class="text-gray-700 truncate">{{ entry.summary }}</span>
          </div>
        } @empty {
          <p class="p-4 text-gray-400">No events yet.</p>
        }
      </div>
    </main>
  `,
})
export class EventsPage {
  protected readonly sections = EVENT_SECTIONS
  protected readonly allEvents = ALL_EVENTS
  protected readonly togglePause = togglePause
  protected readonly clearLog = clearLog
  protected readonly focusEvent = focusEvent

  private readonly store = injectStore(eventLog)
  protected readonly log = computed(() => viewEventLog(this.store()))

  constructor() {
    for (const type of ALL_EVENTS) {
      injectForesightEvent(type, logEvent)
    }
    injectForesightEvent(
      computed(() => this.log().focused),
      countFocused
    )
  }
}
