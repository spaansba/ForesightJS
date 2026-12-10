import { LitElement, css, html } from "lit"
import { customElement, state } from "lit/decorators.js"
import { ForesightManager, type DeviceStrategyChangedEvent } from "js.foresight"

import "./element-tab/element-tab"
import "./base-tab/tab-selector"
import "./log-tab/log-tab"
import "./settings-tab/settings-tab"
import { getEventLogStore } from "./log-tab/log-store"
import type { ControllerTabs, Corner } from "../../types/types"
import { ForesightDevtools } from "../foresight-devtools"
import { CLOSE_SVG, MINIMIZE_SVG } from "../../svg/svg-icons"
import { buttonStyles } from "./shared-styles"

type PanelView = { kind: "open" } | { kind: "minimized"; highlight?: string | null }
type TouchWarning = "hidden" | "shown" | "dismissed"

const touchWarningFor = (strategy: DeviceStrategyChangedEvent["newStrategy"]): TouchWarning =>
  strategy === "touch" ? "shown" : "hidden"

@customElement("control-panel")
export class ControlPanel extends LitElement {
  static styles = [
    buttonStyles,
    css`
      :host {
        --fs-bg: #121211;
        --fs-raised: #1a1a18;
        --fs-hover: #232320;
        --fs-line: #2e2d2a;
        --fs-text: #c9c5bc;
        --fs-muted: #858179;
        --fs-dim: #55534e;
        --fs-mouse: #3b82f6;
        --fs-scroll: #eab308;
        --fs-tab: #f97316;
        --fs-ok: #4ade80;
        --fs-error: #f87171;
        --fs-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        --fs-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
      }

      .panel {
        --panel-offset: 10px;
        position: fixed;
        z-index: 10001;
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        width: 380px;
        height: 400px;
        max-width: calc(100vw - 2 * var(--panel-offset));
        max-height: calc(100vh - 2 * var(--panel-offset));
        box-sizing: border-box;
        overflow: hidden;
        background: var(--fs-bg);
        color: var(--fs-text);
        border: 1px solid var(--fs-line);
        border-radius: 2px;
        box-shadow: 0 16px 40px -12px rgba(0, 0, 0, 0.7);
        font-family: var(--fs-sans);
        font-size: 12px;
        line-height: 1.4;
        font-variant-numeric: tabular-nums;
      }

      .panel.top-left {
        top: var(--panel-offset);
        left: var(--panel-offset);
      }
      .panel.top-right {
        top: var(--panel-offset);
        right: var(--panel-offset);
      }
      .panel.bottom-left {
        bottom: var(--panel-offset);
        left: var(--panel-offset);
      }
      .panel.bottom-right {
        bottom: var(--panel-offset);
        right: var(--panel-offset);
      }

      .panel.minimized {
        width: auto;
        height: auto;
      }

      .panel > *,
      .panel > .pill {
        animation: fs-content-in 0.12s ease-out 0.06s backwards;
      }

      @keyframes fs-content-in {
        from {
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .panel > *,
        .panel > .pill {
          animation: none;
        }
      }

      .bar {
        display: flex;
        align-items: stretch;
        height: 30px;
        padding-right: 4px;
        flex-shrink: 0;
        border-bottom: 1px solid var(--fs-line);
      }

      .brand,
      .pill {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 0 10px;
        font-weight: 600;
        letter-spacing: -0.01em;
        white-space: nowrap;
      }

      .brand {
        border-right: 1px dashed var(--fs-line);
      }

      .pill {
        all: unset;
        display: flex;
        align-items: center;
        gap: 7px;
        height: 28px;
        padding: 0 10px;
        font-weight: 600;
        cursor: pointer;
      }

      .pill:hover {
        background: var(--fs-hover);
      }

      .panel.highlighted {
        animation: fs-pulse 1.4s ease-out 3;
      }

      .hint {
        color: var(--fs-muted);
        font-weight: 400;
        animation: fs-fade-in 0.4s ease-out;
      }

      @keyframes fs-pulse {
        0% {
          box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
        }
        100% {
          box-shadow: 0 0 0 12px rgba(59, 130, 246, 0);
        }
      }

      @keyframes fs-fade-in {
        from {
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .panel.highlighted,
        .hint {
          animation: none;
        }
      }

      tab-selector {
        flex: 1;
      }

      .bar > .btn {
        align-self: center;
      }

      .tab-content {
        flex: 1;
        position: relative;
        min-height: 0;
      }

      .tab-content > * {
        position: absolute;
        inset: 0;
      }

      .touch-warning {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 3px 4px 3px 10px;
        color: var(--fs-muted);
        border-bottom: 1px dashed var(--fs-line);
      }

      .touch-warning span {
        flex: 1;
      }

      .touch-warning b {
        color: var(--fs-scroll);
        font-weight: 500;
      }
    `,
  ]
  @state() private activeTab: ControllerTabs
  @state() private view: PanelView = ForesightDevtools.instance.getSnapshot().settings
    .isControlPanelDefaultMinimized
    ? { kind: "minimized" }
    : { kind: "open" }
  @state() private touchWarning: TouchWarning = touchWarningFor(
    ForesightManager.instance.getSnapshot().currentDeviceStrategy
  )
  @state() private corner: "top-left" | "top-right" | "bottom-left" | "bottom-right" =
    "bottom-right"

  private localStorageSelectedTabKey = "foresight-devtools-control-panel-tab"
  private localStorageCornerKey = "foresight-devtools-control-panel-corner"
  private _abortController: AbortController | null = null

  constructor() {
    super()
    this.activeTab = this.getStoredTab()
    this.corner = this.getStoredCorner()
  }

  connectedCallback(): void {
    super.connectedCallback()
    this._abortController = new AbortController()
    const { signal } = this._abortController

    getEventLogStore().attach()

    ForesightManager.instance.on(
      "deviceStrategyChanged",
      e => {
        this.touchWarning = touchWarningFor(e.newStrategy)
      },
      { signal }
    )

    // Listen for corner change events
    this.addEventListener(
      "corner-change",
      ((e: CustomEvent) => {
        this.setCorner(e.detail.corner)
      }) as EventListener,
      { signal }
    )
  }

  disconnectedCallback(): void {
    super.disconnectedCallback()
    this._abortController?.abort()
    this._abortController = null
    getEventLogStore().detach()
  }

  private getStoredTab(): ControllerTabs {
    try {
      const tab = localStorage.getItem(this.localStorageSelectedTabKey)

      return (tab as ControllerTabs) || "logs"
    } catch (error) {
      console.error(error)

      return "logs"
    }
  }

  private getStoredCorner(): Corner {
    try {
      const stored = localStorage.getItem(this.localStorageCornerKey)
      if (stored) {
        return stored as Corner
      }
    } catch (error) {
      console.error("ForesightDevtools: Failed to load corner from localStorage:", error)
    }

    return "bottom-right"
  }

  private _handleTabChange(event: CustomEvent) {
    this.activeTab = event.detail.tab
    this.setStoredTab(this.activeTab)
  }

  private setStoredTab(tab: ControllerTabs): void {
    try {
      localStorage.setItem(this.localStorageSelectedTabKey, tab)
    } catch (error) {
      console.warn("ForesightDevtools: Failed to save tab preference to localStorage:", error)
    }
  }

  private setStoredCorner(corner: Corner): void {
    try {
      localStorage.setItem(this.localStorageCornerKey, corner)
    } catch (error) {
      console.warn("ForesightDevtools: Failed to save corner to localStorage:", error)
    }
  }

  private dismissWarning(): void {
    this.touchWarning = "dismissed"
  }

  public setCorner(corner: Corner): void {
    this.corner = corner
    this.setStoredCorner(this.corner)
    this.requestUpdate()
  }

  private async handleMinimizeClick(event: Event): Promise<void> {
    event.stopPropagation()
    const from = this.renderRoot.querySelector(".panel")?.getBoundingClientRect()
    this.view = this.view.kind === "open" ? { kind: "minimized" } : { kind: "open" }
    await this.updateComplete

    const panel = this.renderRoot.querySelector<HTMLElement>(".panel")
    if (!panel || !from || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    const to = panel.getBoundingClientRect()
    panel.animate(
      [
        { width: `${from.width}px`, height: `${from.height}px` },
        { width: `${to.width}px`, height: `${to.height}px` },
      ],
      { duration: 160, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    )
  }

  public highlight(message?: string): void {
    if (this.view.kind === "minimized") {
      this.view = { kind: "minimized", highlight: message ?? null }
    }
  }

  /**
   * Only the active tab is mounted; hidden tabs would otherwise keep their
   * manager listeners and element subscriptions running invisibly.
   */
  private renderActiveTab() {
    switch (this.activeTab) {
      case "elements":
        return html`<element-tab></element-tab>`
      case "settings":
        return html`<settings-tab></settings-tab>`
      case "logs":
      default:
        return html`<log-tab></log-tab>`
    }
  }

  protected render() {
    const { view } = this

    if (view.kind === "minimized") {
      return html`
        <div
          class="panel ${this.corner} minimized ${view.highlight !== undefined ? "highlighted" : ""}"
        >
          <button class="pill" @click="${this.handleMinimizeClick}" title="Open devtools">
            foresight ${view.highlight ? html`<span class="hint">${view.highlight}</span>` : ""}
          </button>
        </div>
      `
    }

    return html`
      <div class="panel ${this.corner}">
        <div class="bar">
          <span class="brand">foresight</span>
          <tab-selector
            .activeTab="${this.activeTab}"
            @tab-change="${this._handleTabChange}"
          ></tab-selector>
          <button class="btn" @click="${this.handleMinimizeClick}" title="Minimize">
            ${MINIMIZE_SVG}
          </button>
        </div>
        ${
          this.touchWarning === "shown"
            ? html`
                <div class="touch-warning">
                  <span><b>touch device</b>, no trajectories or visibility sort</span>
                  <button class="btn" @click="${this.dismissWarning}" title="Dismiss">
                    ${CLOSE_SVG}
                  </button>
                </div>
              `
            : ""
        }
        <div class="tab-content">${this.renderActiveTab()}</div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "control-panel": ControlPanel
  }
}
