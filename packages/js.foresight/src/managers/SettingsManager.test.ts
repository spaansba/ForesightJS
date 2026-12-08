import { describe, expect, it } from "vite-plus/test"
import { applySettingsChanges, createSettings } from "./SettingsManager"
import type { UpdateForsightManagerSettings } from "../types/types"

describe("SettingsManager", () => {
  describe("createSettings", () => {
    it("returns default settings when called without arguments", () => {
      expect(createSettings()).toEqual({
        enableMousePrediction: true,
        enableScrollPrediction: true,
        enableTabPrediction: true,
        trajectoryPredictionTime: 120,
        scrollMargin: 150,
        tabOffset: 2,
        defaultHitSlop: { top: 0, left: 0, right: 0, bottom: 0 },
        touchDeviceStrategy: "onTouchStart",
        minimumConnectionType: "3g",
        setDataAttributes: true,
      })
    })

    it("applies initial overrides with clamping and normalization", () => {
      const settings = createSettings({
        trajectoryPredictionTime: 999,
        scrollMargin: 0,
        tabOffset: -5,
        defaultHitSlop: 25,
        enableMousePrediction: false,
        touchDeviceStrategy: "viewport",
      })

      expect(settings).toMatchObject({
        trajectoryPredictionTime: 200,
        scrollMargin: 30,
        tabOffset: 0,
        defaultHitSlop: { top: 25, left: 25, right: 25, bottom: 25 },
        enableMousePrediction: false,
        touchDeviceStrategy: "viewport",
      })
    })
  })

  describe("applySettingsChanges", () => {
    it("returns an empty array when props is undefined", () => {
      const settings = createSettings()
      expect(applySettingsChanges(settings, undefined)).toEqual([])
    })

    it("ignores undefined values and unchanged values", () => {
      const settings = createSettings()
      const changes = applySettingsChanges(settings, {
        enableMousePrediction: undefined,
        trajectoryPredictionTime: 120,
        defaultHitSlop: 0,
      })

      expect(changes).toEqual([])
      expect(settings.enableMousePrediction).toBe(true)
    })

    it("clamps numeric settings and skips changes that clamp to the current value", () => {
      const settings = createSettings({ trajectoryPredictionTime: 200, tabOffset: 0 })
      const changes = applySettingsChanges(settings, {
        trajectoryPredictionTime: 500,
        tabOffset: -10,
        scrollMargin: 999,
      })

      expect(changes).toEqual([{ setting: "scrollMargin", oldValue: 150, newValue: 300 }])
      expect(settings.scrollMargin).toBe(300)
    })

    it("compares defaultHitSlop by value after normalization", () => {
      const settings = createSettings({ defaultHitSlop: 40 })
      expect(
        applySettingsChanges(settings, {
          defaultHitSlop: { top: 40, left: 40, right: 40, bottom: 40 },
        })
      ).toEqual([])

      const changes = applySettingsChanges(settings, { defaultHitSlop: 50 })
      expect(changes).toEqual([
        {
          setting: "defaultHitSlop",
          oldValue: { top: 40, left: 40, right: 40, bottom: 40 },
          newValue: { top: 50, left: 50, right: 50, bottom: 50 },
        },
      ])
    })

    it("ignores unknown and prototype keys", () => {
      const settings = createSettings()
      const malicious = {
        unknownSetting: 123,
        toString: "evil",
        enableTabPrediction: false,
      } as unknown as Partial<UpdateForsightManagerSettings>

      const changes = applySettingsChanges(settings, malicious)

      expect(changes).toEqual([{ setting: "enableTabPrediction", oldValue: true, newValue: false }])
      expect("unknownSetting" in settings).toBe(false)
      expect(typeof settings.toString).toBe("function")
    })
  })
})
