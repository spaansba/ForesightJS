export {
  ForesightManager,
  type ForesightElementState,
  type ForesightCallback,
  type ForesightCallbackContext,
  type ForesightManagerSettingsInput,
  type ForesightManagerSettings,
  type ForesightEvent,
  type ForesightEventMap,
  type ElementRegisteredEvent,
  type DeviceStrategyChangedEvent,
  type ElementUnregisteredEvent,
  type CallbackInvokedEvent,
  type CallbackCompletedEvent,
  type MouseTrajectoryUpdateEvent,
  type ScrollTrajectoryUpdateEvent,
  type ManagerSettingsChangedEvent,
  type HitSlop,
  type CallbackHitType,
  type TouchDeviceStrategy,
  type MinimumConnectionType,
} from "js.foresight"
export type {
  ForesightOptions,
  ForesightOptionsInput,
  ForesightRef,
  ForesightResult,
} from "./types.js"
export { foresight } from "./foresight.js"
export { useForesight } from "./useForesight.js"
export { useForesightEvent } from "./useForesightEvent.js"
