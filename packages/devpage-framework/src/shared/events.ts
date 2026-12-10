import type {
  CallbackHitType,
  ForesightElementState,
  ForesightEvent,
  ForesightEventMap,
} from "js.foresight"
import { createStore } from "./store"

export const ALL_EVENTS = [
  "elementRegistered",
  "elementUnregistered",
  "callbackInvoked",
  "callbackCompleted",
  "managerSettingsChanged",
  "deviceStrategyChanged",
] as const satisfies readonly ForesightEvent[]

export type LoggedEvent = (typeof ALL_EVENTS)[number]

const EVENT_COLORS: Record<LoggedEvent, string> = {
  elementRegistered: "text-green-700",
  elementUnregistered: "text-red-700",
  callbackInvoked: "text-amber-700",
  callbackCompleted: "text-purple-700",
  managerSettingsChanged: "text-cyan-700",
  deviceStrategyChanged: "text-teal-700",
}

const MAX_LOG_ENTRIES = 200

const formatHitType = (hitType: CallbackHitType) =>
  "subType" in hitType ? `${hitType.kind}:${hitType.subType}` : hitType.kind

const formatElementName = (state: ForesightElementState) => {
  const name = state.name || state.id.slice(0, 8)

  return state.meta.href ? `${name} (meta.href: ${state.meta.href})` : name
}

const summarizeEvent = (event: ForesightEventMap[LoggedEvent]) => {
  switch (event.type) {
    case "elementRegistered":
      return `"${formatElementName(event.state)}" registered`
    case "elementUnregistered":
      return `"${formatElementName(event.state)}" unregistered (${event.unregisterReason})`
    case "callbackInvoked":
      return `"${formatElementName(event.state)}" callback invoked [${formatHitType(event.hitType)}]`
    case "callbackCompleted":
      return `"${formatElementName(event.state)}" callback ${event.status ?? "done"} (${event.durationMs.toFixed(1)}ms) [${formatHitType(event.hitType)}]`
    case "managerSettingsChanged":
      return `settings changed: ${event.updatedSettings.map(s => s.setting).join(", ")}`
    case "deviceStrategyChanged":
      return `device strategy: ${event.oldStrategy} -> ${event.newStrategy}`
  }
}

type LogEntry = { id: number; type: LoggedEvent; time: string; color: string; summary: string }

export const eventLog = createStore({
  entries: [] as LogEntry[],
  paused: false,
  focused: "callbackInvoked" as LoggedEvent,
  focusedCount: 0,
})

let nextId = 0

export const logEvent = (event: ForesightEventMap[LoggedEvent]) => {
  const { entries, paused } = eventLog.get()
  if (paused) {
    return
  }

  const entry: LogEntry = {
    id: nextId++,
    type: event.type,
    time: new Date(event.timestamp).toLocaleTimeString(),
    color: EVENT_COLORS[event.type],
    summary: summarizeEvent(event),
  }
  eventLog.set({ entries: [entry, ...entries].slice(0, MAX_LOG_ENTRIES) })
}

export const togglePause = () => eventLog.set({ paused: !eventLog.get().paused })

export const clearLog = () => eventLog.set({ entries: [] })

export const focusEvent = (value: string) => {
  const focused = ALL_EVENTS.find(type => type === value)
  if (focused) {
    eventLog.set({ focused, focusedCount: 0 })
  }
}

export const countFocused = () => eventLog.set({ focusedCount: eventLog.get().focusedCount + 1 })

export const viewEventLog = (log: ReturnType<typeof eventLog.get>) => ({
  ...log,
  counters: ALL_EVENTS.map(type => ({
    type,
    color: EVENT_COLORS[type],
    count: log.entries.filter(entry => entry.type === type).length,
  })),
  status: `${log.entries.length} / ${MAX_LOG_ENTRIES} events logged`,
})
