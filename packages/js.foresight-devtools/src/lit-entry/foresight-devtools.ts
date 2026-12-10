import { LitElement, css, html } from "lit"
import { customElement, state } from "lit/decorators.js"
import {
  ForesightManager,
  type ForesightElement,
  type ForesightManagerSettings,
} from "js.foresight"
import { countCallbackHit, createCallbackHits } from "../helpers/callbackHits"
import {
  SHOW_KEYS,
  type DeepPartial,
  type DevtoolsSettings,
  type ForesightDevtoolsData,
  type LogEvents,
  type ShowKey,
  type ShowSettings,
} from "../types/types"

import "./control-panel/control-panel"
import "./debug-overlay/debug-overlay"

@customElement("foresight-devtools")
export class ForesightDevtools extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `,
  ]

  @state() private isInitialized = false

  private static _instance: ForesightDevtools | null = null
  private _abortController: AbortController | null = null

  public readonly callbackHits = createCallbackHits()
  public readonly callbackCompletedAt = new WeakMap<ForesightElement, number>()
  public initialSettings: Readonly<{
    manager: ForesightManagerSettings
    show: ShowSettings
  }> | null = null

  private settings: DevtoolsSettings = {
    show: {
      controlPanel: true,
      nameTags: true,
      elementOverlays: true,
      mouseTrajectory: true,
      scrollTrajectory: true,
    },
    isControlPanelDefaultMinimized: false,
    sortElementList: "visibility",
    logging: {
      logLocation: "controlPanel",
      callbackCompleted: true,
      callbackInvoked: true,
      elementRegistered: false,
      elementUnregistered: false,
      managerSettingsChanged: true,
      mouseTrajectoryUpdate: false,
      scrollTrajectoryUpdate: false,
      deviceStrategyChanged: true,
      connectionChanged: true,
    },
  }

  private constructor() {
    super()
  }

  private static createAndAppendInstance(): void {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return
    }

    ForesightDevtools._instance = document.createElement("foresight-devtools") as ForesightDevtools
    document.body.appendChild(ForesightDevtools._instance)
  }

  public static initialize(props?: DeepPartial<DevtoolsSettings>): ForesightDevtools | null {
    if (!ForesightDevtools._instance) {
      ForesightDevtools.createAndAppendInstance()
    }

    const devtools = ForesightDevtools._instance
    if (!devtools) {
      return null
    }

    devtools.isInitialized = true
    devtools.setSettings(props)

    return devtools
  }

  public static get instance(): ForesightDevtools {
    const devtools = ForesightDevtools._instance ?? ForesightDevtools.initialize()
    if (!devtools) {
      throw new Error("ForesightDevtools is only available in the browser")
    }

    return devtools
  }

  public getSnapshot(): ForesightDevtoolsData {
    return { settings: this.settings }
  }

  connectedCallback() {
    super.connectedCallback()
    this._abortController = new AbortController()
    const { signal } = this._abortController
    ForesightManager.instance.on(
      "callbackInvoked",
      e => countCallbackHit(this.callbackHits, e.hitType),
      { signal }
    )
    ForesightManager.instance.on(
      "callbackCompleted",
      e => {
        this.callbackCompletedAt.set(e.element, e.timestamp)
      },
      { signal }
    )
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._abortController?.abort()
    this._abortController = null
    this.cleanup()
  }

  private shouldUpdateSetting<T>(newValue: T | undefined, currentValue: T): newValue is T {
    return newValue !== undefined && newValue !== currentValue
  }

  private updateLoggingSetting<K extends keyof LogEvents>(
    key: K,
    newValue: LogEvents[K] | undefined
  ): void {
    if (this.shouldUpdateSetting(newValue, this.settings.logging[key])) {
      this.settings.logging[key] = newValue!
    }
  }

  private updateShowSetting<K extends ShowKey>(
    key: K,
    newValue: ShowSettings[K] | undefined
  ): boolean {
    if (this.shouldUpdateSetting(newValue, this.settings.show[key])) {
      this.settings.show[key] = newValue!

      return true
    }

    return false
  }

  /**
   * Set every flag inside `show` to the same value. Useful for "turn the
   * entire devtools UI off" without listing each key.
   */
  public setAllShow(value: boolean) {
    const show = Object.fromEntries(SHOW_KEYS.map(k => [k, value])) as ShowSettings
    this.setSettings({ show })
  }

  public highlight(message?: string) {
    this.shadowRoot?.querySelector("control-panel")?.highlight(message)
  }

  public setSettings(props?: DeepPartial<DevtoolsSettings>) {
    if (props === undefined) {
      return
    }

    if (props.show) {
      let needsUpdate = false
      for (const key of SHOW_KEYS) {
        if (this.updateShowSetting(key, props.show[key])) {
          needsUpdate = true
        }
      }
      if (needsUpdate) {
        this.requestUpdate()
      }
    }

    if (
      this.shouldUpdateSetting(
        props.isControlPanelDefaultMinimized,
        this.settings.isControlPanelDefaultMinimized
      )
    ) {
      this.settings.isControlPanelDefaultMinimized = props.isControlPanelDefaultMinimized!
    }

    if (this.shouldUpdateSetting(props.sortElementList, this.settings.sortElementList)) {
      this.settings.sortElementList = props.sortElementList!
    }

    // Handle logging settings
    if (props.logging) {
      if (this.shouldUpdateSetting(props.logging.logLocation, this.settings.logging.logLocation)) {
        this.settings.logging.logLocation = props.logging.logLocation
      }

      this.updateLoggingSetting("callbackCompleted", props.logging.callbackCompleted)
      this.updateLoggingSetting("callbackInvoked", props.logging.callbackInvoked)
      this.updateLoggingSetting("elementRegistered", props.logging.elementRegistered)
      this.updateLoggingSetting("elementUnregistered", props.logging.elementUnregistered)
      this.updateLoggingSetting("managerSettingsChanged", props.logging.managerSettingsChanged)
      this.updateLoggingSetting("mouseTrajectoryUpdate", props.logging.mouseTrajectoryUpdate)
      this.updateLoggingSetting("scrollTrajectoryUpdate", props.logging.scrollTrajectoryUpdate)
      this.updateLoggingSetting("deviceStrategyChanged", props.logging.deviceStrategyChanged)
      this.updateLoggingSetting("connectionChanged", props.logging.connectionChanged)
    }
  }

  private cleanup() {
    // Just trigger a re-render to hide the components
    this.requestUpdate()
  }

  render() {
    if (!this.isInitialized) {
      return html``
    }

    const { show } = this.settings

    return html`
      ${show.controlPanel ? html`<control-panel></control-panel>` : ""}
      <debug-overlay
        .showElementOverlays=${show.elementOverlays}
        .showMouseTrajectory=${show.mouseTrajectory}
        .showScrollTrajectory=${show.scrollTrajectory}
        .showNameTags=${show.nameTags}
      ></debug-overlay>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "foresight-devtools": ForesightDevtools
  }
}
