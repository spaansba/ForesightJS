import { useForesightEvent } from "@foresightjs/react"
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
import { Sections, useStore } from "../ui"

const Events = () => {
  const log = viewEventLog(useStore(eventLog))

  useForesightEvent("elementRegistered", logEvent)
  useForesightEvent("elementUnregistered", logEvent)
  useForesightEvent("callbackInvoked", logEvent)
  useForesightEvent("callbackCompleted", logEvent)
  useForesightEvent("managerSettingsChanged", logEvent)
  useForesightEvent("deviceStrategyChanged", logEvent)
  useForesightEvent(log.focused, countFocused)

  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">Events</h1>
        <div className="flex gap-2">
          <button type="button" className="btn" onClick={togglePause}>
            {log.paused ? "Resume" : "Pause"}
          </button>
          <button type="button" className="btn" onClick={clearLog}>
            Clear
          </button>
        </div>
      </div>
      <p className="page-intro">
        Live stream from <code>useForesightEvent</code>, one subscription per event type. Hover the
        elements below to generate events.
      </p>

      <Sections sections={EVENT_SECTIONS} />

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {log.counters.map(counter => (
          <div key={counter.type} className="border border-gray-300 bg-white px-3 py-2">
            <div className="text-[10px] text-gray-500 truncate">{counter.type}</div>
            <div className={`text-lg font-semibold tabular-nums ${counter.color}`}>
              {counter.count}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 text-xs">
        <label htmlFor="focused-event">Dynamic subscription</label>
        <select
          id="focused-event"
          className="border border-gray-400 px-2 py-1"
          value={log.focused}
          onChange={e => focusEvent(e.target.value)}
        >
          {ALL_EVENTS.map(type => (
            <option key={type}>{type}</option>
          ))}
        </select>
        <span className="font-mono">count since switch: {log.focusedCount}</span>
      </div>

      <p className="text-xs text-gray-400">{log.status}</p>
      <div className="h-125 overflow-y-auto font-mono text-[11px] border border-gray-300 bg-white">
        {log.entries.length === 0 && <p className="p-4 text-gray-400">No events yet.</p>}
        {log.entries.map(entry => (
          <div key={entry.id} className="flex gap-3 px-3 py-1 border-b border-gray-100">
            <span className="text-gray-400 shrink-0 w-20 tabular-nums">{entry.time}</span>
            <span className={`shrink-0 w-48 ${entry.color}`}>{entry.type}</span>
            <span className="text-gray-700 truncate">{entry.summary}</span>
          </div>
        ))}
      </div>
    </main>
  )
}

export default Events
