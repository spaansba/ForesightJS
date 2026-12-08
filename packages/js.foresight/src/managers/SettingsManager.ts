import {
  DEFAULT_ENABLE_MOUSE_PREDICTION,
  DEFAULT_ENABLE_SCROLL_PREDICTION,
  DEFAULT_ENABLE_TAB_PREDICTION,
  DEFAULT_HITSLOP,
  DEFAULT_SCROLL_MARGIN,
  DEFAULT_TAB_OFFSET,
  DEFAULT_TRAJECTORY_PREDICTION_TIME,
  MAX_SCROLL_MARGIN,
  MAX_TAB_OFFSET,
  MAX_TRAJECTORY_PREDICTION_TIME,
  MIN_SCROLL_MARGIN,
  MIN_TAB_OFFSET,
  MIN_TRAJECTORY_PREDICTION_TIME,
} from "../constants"
import { areRectsEqual, normalizeHitSlop } from "../helpers/rectAndHitSlop"
import type {
  ForesightManagerSettings,
  HitSlop,
  NumericSettingKeys,
  Rect,
  UpdatedManagerSetting,
  UpdateForsightManagerSettings,
} from "../types/types"

const NUMERIC_RANGES = {
  trajectoryPredictionTime: [MIN_TRAJECTORY_PREDICTION_TIME, MAX_TRAJECTORY_PREDICTION_TIME],
  scrollMargin: [MIN_SCROLL_MARGIN, MAX_SCROLL_MARGIN],
  tabOffset: [MIN_TAB_OFFSET, MAX_TAB_OFFSET],
} satisfies Record<NumericSettingKeys, readonly [min: number, max: number]>

export const createSettings = (
  initial?: Partial<UpdateForsightManagerSettings>
): ForesightManagerSettings => {
  const settings: ForesightManagerSettings = {
    enableMousePrediction: DEFAULT_ENABLE_MOUSE_PREDICTION,
    enableScrollPrediction: DEFAULT_ENABLE_SCROLL_PREDICTION,
    enableTabPrediction: DEFAULT_ENABLE_TAB_PREDICTION,
    trajectoryPredictionTime: DEFAULT_TRAJECTORY_PREDICTION_TIME,
    scrollMargin: DEFAULT_SCROLL_MARGIN,
    tabOffset: DEFAULT_TAB_OFFSET,
    defaultHitSlop: normalizeHitSlop(DEFAULT_HITSLOP),
    touchDeviceStrategy: "onTouchStart",
    minimumConnectionType: "3g",
    setDataAttributes: true,
  }

  applySettingsChanges(settings, initial)
  return settings
}

/**
 * Apply settings changes in-place, clamping numeric settings to their valid
 * ranges and normalizing `defaultHitSlop`. Returns only the settings whose
 * value actually changed.
 */
export const applySettingsChanges = (
  settings: ForesightManagerSettings,
  props?: Partial<UpdateForsightManagerSettings>
): UpdatedManagerSetting[] => {
  const changes: UpdatedManagerSetting[] = []
  if (!props) {
    return changes
  }

  for (const key in props) {
    const raw = props[key as keyof UpdateForsightManagerSettings]
    if (!Object.hasOwn(settings, key) || raw === undefined) {
      continue
    }

    const oldValue = settings[key as keyof ForesightManagerSettings]
    let newValue: unknown = raw

    if (key === "defaultHitSlop") {
      newValue = normalizeHitSlop(raw as HitSlop)
      if (areRectsEqual(oldValue as Rect, newValue as Rect)) {
        continue
      }
    } else {
      const range = NUMERIC_RANGES[key as NumericSettingKeys]
      if (range) {
        newValue = Math.min(Math.max(raw as number, range[0]), range[1])
      }
      if (newValue === oldValue) {
        continue
      }
    }

    ;(settings as Record<string, unknown>)[key] = newValue
    changes.push({ setting: key, oldValue, newValue } as UpdatedManagerSetting)
  }

  return changes
}
