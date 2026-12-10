import { LitElement, html, css, PropertyValues } from "lit"
import { customElement, property } from "lit/decorators.js"
import type { SerializedEventData } from "../../../helpers/safeSerializeEventData"
import { EVENT_LOOK } from "./log-store"
import { selectableRowStyles } from "../shared-styles"

@customElement("single-log")
export class SingleLog extends LitElement {
  static styles = [
    selectableRowStyles,
    css`
      :host([error]) {
        background: color-mix(in srgb, var(--fs-error) 10%, transparent);
      }

      .row {
        gap: 10px;
      }

      .time {
        flex-shrink: 0;
        color: var(--fs-dim);
      }

      .type {
        flex-shrink: 0;
        width: 8ch;
        white-space: nowrap;
      }

      .summary {
        flex: 1;
        min-width: 0;
        color: var(--fs-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ]

  @property({ attribute: false }) log!: SerializedEventData
  @property({ type: Boolean, reflect: true }) selected: boolean = false
  @property({ attribute: false }) onSelect: ((logId: string) => void) | undefined
  @property({ type: Boolean, reflect: true }) error: boolean = false

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("log")) {
      this.error = this.log.type === "callbackCompleted" && this.log.status === "failed"
    }
  }

  render() {
    const log = this.log
    const look = this.error ? EVENT_LOOK.serializationError : EVENT_LOOK[log.type]

    return html`
      <div class="row" @click=${() => this.onSelect?.(log.logId)}>
        <span class="time">${log.localizedTimestamp}</span>
        <span class="type" style="color: ${look.color}" title=${log.type}>${look.label}</span>
        <span class="summary" title="${log.summary}">${log.summary}</span>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "single-log": SingleLog
  }
}
