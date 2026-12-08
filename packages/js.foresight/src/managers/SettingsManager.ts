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

const applySetting = <K extends keyof ForesightManagerSettings>(
  settings: ForesightManagerSettings,
  setting: K,
  raw: UpdateForsightManagerSettings[K] | undefined,
  changes: UpdatedManagerSetting[]
): void => {
  if (raw === undefined) {
    return
  }

  const oldValue = settings[setting]
  let newValue: ForesightManagerSettings[K]

  if (setting === "defaultHitSlop") {
    newValue = normalizeHitSlop(raw as HitSlop) as ForesightManagerSettings[K]
    if (areRectsEqual(oldValue as Rect, newValue as Rect)) {
      return
    }
  } else {
    const range = NUMERIC_RANGES[setting as NumericSettingKeys]
    newValue = (
      range ? Math.min(Math.max(raw as number, range[0]), range[1]) : raw
    ) as ForesightManagerSettings[K]
    if (newValue === oldValue) {
      return
    }
  }

  settings[setting] = newValue
  changes.push({ setting, oldValue, newValue } as UpdatedManagerSetting)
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
    if (!Object.hasOwn(settings, key)) {
      continue
    }

    const setting = key as keyof ForesightManagerSettings
    applySetting(settings, setting, props[setting], changes)
  }

  return changes
}
