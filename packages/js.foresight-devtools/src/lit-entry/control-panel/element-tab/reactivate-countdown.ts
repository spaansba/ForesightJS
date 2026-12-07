import { ForesightManager, type ForesightElement, type ForesightElementState } from "js.foresight"
import { LitElement, css, html } from "lit"
import { customElement, property, state } from "lit/decorators.js"
import { ForesightDevtools } from "../../foresight-devtools"

@customElement("reactivate-countdown")
export class ReactivateCountdown extends LitElement {
  static styles = [
    css`
      :host {
        display: inline-flex;
      }

      .reactivate-button {
        all: unset;
        padding: 0 4px;
        color: var(--fs-muted);
        cursor: pointer;
      }

      .reactivate-button:hover {
        background: var(--fs-hover);
        color: var(--fs-text);
      }
    `,
  ]

  @property({ attribute: false }) element!: ForesightElement
  @property({ attribute: false }) state!: ForesightElementState
  @state()
  private remainingTime: number = 0

  @state()
  private isCountdownActive: boolean = false

  private intervalId: number | null = null
  private startTime: number = 0
  private lastDisplayedTime: string = ""
  private countdownForElement: ForesightElement | null = null
  private countdownReactivateAfter: number = 0

  connectedCallback() {
    super.connectedCallback()
    this.checkAndStartCountdown()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.clearCountdown()
  }

  willUpdate(changedProperties: Map<string | number | symbol, unknown>) {
    super.willUpdate(changedProperties)
    if (changedProperties.has("state")) {
      this.checkAndStartCountdown()
    }
  }

  private checkAndStartCountdown() {
    const state = this.state

    if (!state) {
      this.clearCountdown()

      return
    }

    // Show countdown when:
    // 1. Callback is inactive (not currently active)
    // 2. Callback has completed at least once (has a status)
    // 3. reactivateAfter is not 0 (otherwise instant reactivation)
    const hasCallbackHistory = state.status !== undefined
    const shouldShowCountdown = !state.isActive && hasCallbackHistory && state.reactivateAfter > 0

    if (shouldShowCountdown) {
      this.startCountdown()
    } else {
      this.clearCountdown()
    }
  }

  private startCountdown() {
    // Don't restart if already counting down for the same element with the same duration
    if (
      this.isCountdownActive &&
      this.countdownForElement === this.element &&
      this.countdownReactivateAfter === this.state.reactivateAfter
    ) {
      return
    }

    const durationChanged =
      this.countdownForElement === this.element &&
      this.countdownReactivateAfter !== this.state.reactivateAfter

    this.clearCountdown()

    const state = this.state
    if (!state) {
      return
    }

    this.countdownForElement = this.element
    this.countdownReactivateAfter = state.reactivateAfter
    this.isCountdownActive = true

    if (state.reactivateAfter === Infinity) {
      this.remainingTime = Infinity

      return
    }

    const reactivateAfter = state.reactivateAfter
    const completedAt = ForesightDevtools.instance.callbackCompletedAt

    // Anchor to when the callback completed so scrolling a virtualized row out
    // of view and back (or switching tabs) preserves the remaining time. If
    // reactivateAfter changed mid-countdown, the manager rescheduled from now.
    if (durationChanged) {
      this.startTime = Date.now()
      completedAt.set(this.element, this.startTime)
    } else {
      this.startTime = completedAt.get(this.element) ?? Date.now()
    }

    const updateCountdown = () => {
      const elapsed = Date.now() - this.startTime
      const remaining = Math.max(0, reactivateAfter - elapsed)
      const formatted = this.formatTime(remaining)

      if (formatted !== this.lastDisplayedTime) {
        this.lastDisplayedTime = formatted
        this.remainingTime = remaining
        this.requestUpdate()
      }

      if (remaining <= 0 || this.state.isActive) {
        this.clearCountdown()
      }
    }

    updateCountdown()

    if (this.remainingTime > 0 && typeof window !== "undefined") {
      this.intervalId = window.setInterval(updateCountdown, 100)
    }
  }

  private clearCountdown() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }

    this.isCountdownActive = false
    this.remainingTime = 0
    this.lastDisplayedTime = ""
    this.countdownForElement = null
    this.countdownReactivateAfter = 0
  }

  private handleTimerClick = (e: MouseEvent) => {
    e.stopPropagation()
    ForesightManager.instance.reactivate(this.element)
  }

  private formatTime(ms: number): string {
    if (ms === Infinity) {
      return "∞"
    }

    const totalSeconds = Math.ceil(ms / 1000)

    if (totalSeconds < 60) {
      return `${totalSeconds}s`
    }

    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    if (minutes < 60) {
      return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    if (remainingMinutes > 0) {
      return `${hours}h ${remainingMinutes}m`
    }

    return `${hours}h`
  }

  render() {
    if (!this.isCountdownActive) {
      return html``
    }

    if (this.remainingTime === Infinity) {
      return html`
        <button
          class="reactivate-button"
          @click="${this.handleTimerClick}"
          data-tip="Never reactivates on its own. Click to reactivate"
        >
          ∞
        </button>
      `
    }

    if (this.remainingTime <= 0) {
      return html``
    }

    return html`
      <button
        class="reactivate-button"
        @click="${this.handleTimerClick}"
        data-tip="Reactivates in this long. Click to do it now"
      >
        ${this.formatTime(this.remainingTime)}
      </button>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "reactivate-countdown": ReactivateCountdown
  }
}
