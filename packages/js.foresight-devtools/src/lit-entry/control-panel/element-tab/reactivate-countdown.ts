import { ForesightManager, type ForesightElement, type ForesightElementState } from "js.foresight"
import { LitElement, css, html, type PropertyValues } from "lit"
import { customElement, property } from "lit/decorators.js"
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

  private intervalId: number | undefined

  connectedCallback() {
    super.connectedCallback()
    this.sync()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.stopTicking()
  }

  willUpdate(changed: PropertyValues<this>) {
    if (changed.has("state")) {
      this.sync(changed.get("state"))
    }
  }

  private sync(prev?: ForesightElementState) {
    if (!this.state || !isSettled(this.state) || !Number.isFinite(this.state.reactivateAfter)) {
      this.stopTicking()
      return
    }

    const completedAt = ForesightDevtools.instance.callbackCompletedAt
    const rescheduled =
      prev?.id === this.state.id &&
      isSettled(prev) &&
      prev.reactivateAfter !== this.state.reactivateAfter

    if (rescheduled || !completedAt.has(this.element)) {
      completedAt.set(this.element, Date.now())
    }

    this.intervalId ??= window.setInterval(() => this.requestUpdate(), 250)
  }

  private stopTicking() {
    clearInterval(this.intervalId)
    this.intervalId = undefined
  }

  private remaining(): number {
    if (!this.state || !isSettled(this.state)) {
      return 0
    }

    if (this.state.reactivateAfter === Infinity) {
      return Infinity
    }

    const completedAt =
      ForesightDevtools.instance.callbackCompletedAt.get(this.element) ?? Date.now()

    return Math.max(0, completedAt + this.state.reactivateAfter - Date.now())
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
    const remaining = this.remaining()

    if (remaining <= 0) {
      return html``
    }

    const title =
      remaining === Infinity
        ? "Never reactivates on its own. Click to reactivate"
        : "Reactivates in this long. Click to do it now"

    return html`
      <button class="reactivate-button" @click="${this.handleTimerClick}" title="${title}">
        ${this.formatTime(remaining)}
      </button>
    `
  }
}

const isSettled = ({ status }: ForesightElementState) =>
  status === "succeeded" || status === "failed"

declare global {
  interface HTMLElementTagNameMap {
    "reactivate-countdown": ReactivateCountdown
  }
}
