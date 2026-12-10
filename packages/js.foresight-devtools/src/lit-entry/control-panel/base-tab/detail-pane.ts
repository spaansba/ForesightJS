import { LitElement, html, css } from "lit"
import { customElement, property } from "lit/decorators.js"
import "../copy-button"
import { CLOSE_SVG } from "../../../svg/svg-icons"
import { buttonStyles } from "../shared-styles"

@customElement("detail-pane")
export class DetailPane extends LitElement {
  static styles = [
    buttonStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        max-height: 45%;
        border-top: 1px dashed var(--fs-line);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
        height: 22px;
        padding: 0 4px 0 10px;
      }

      .title {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--fs-text);
      }

      .btn {
        height: 18px;
        min-width: 18px;
        padding: 0 2px;
      }

      .btn svg {
        width: 12px;
        height: 12px;
      }

      pre {
        margin: 0;
        padding: 0 10px 8px;
        overflow: auto;
        color: var(--fs-muted);
        font-family: var(--fs-mono);
        font-size: 10.5px;
        line-height: 1.5;
        scrollbar-width: thin;
        scrollbar-color: var(--fs-line) transparent;
      }
    `,
  ]

  @property() heading: string = ""
  @property() json: string = ""
  @property({ attribute: false }) onClose: (() => void) | undefined

  render() {
    return html`
      <div class="head">
        <span class="title">${this.heading}</span>
        <copy-button
          title="Copy as JSON"
          .onCopy=${() => navigator.clipboard.writeText(this.json)}
        ></copy-button>
        <button class="btn" title="Close" @click=${() => this.onClose?.()}>${CLOSE_SVG}</button>
      </div>
      <pre>${this.json}</pre>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "detail-pane": DetailPane
  }
}
