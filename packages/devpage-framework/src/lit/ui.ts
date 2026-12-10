import { html, nothing } from "lit"
import { classMap } from "lit/directives/class-map.js"
import { repeat } from "lit/directives/repeat.js"
import { ForesightController } from "@foresightjs/lit"
import { statsRows, type ButtonSpec, type Row, type SectionView } from "../shared/demo"
import { LightElement, define } from "./base"

export const rows = (items: Row[]) => html`
  <dl class="rows">
    ${repeat(
      items,
      row => row.label,
      row =>
        html`<div>
          <dt>${row.label}</dt>
          <dd class=${classMap({ on: row.on })}>${row.value}</dd>
        </div>`
    )}
  </dl>
`

class DemoButton extends LightElement {
  static override properties = { button: { attribute: false }, onClick: { attribute: false } }
  declare button: ButtonSpec
  declare onClick?: () => void

  readonly #target = new ForesightController(this, () => this.button.options)

  override render() {
    return html`
      <button
        type="button"
        class="target ${this.button.className}"
        @click=${() => this.onClick?.()}
        ${this.#target.attach}
      >
        <span class=${this.button.labelClass ?? nothing}>${this.button.label}</span>
      </button>
      ${rows(statsRows(this.#target.state))}
    `
  }
}
define("lit-demo-button", DemoButton)

export const sections = (views: SectionView[]) =>
  repeat(
    views,
    section => section.title,
    section => html`
      <section class="section">
        <div class="section-header">
          <h3 class="section-title">${section.title}</h3>
          ${
            section.toggle
              ? html`<button type="button" class="btn" @click=${section.toggle.flip}>
                  ${section.toggle.label}
                </button>`
              : nothing
          }
        </div>
        <div class="cards">
          ${repeat(
            section.cards,
            card => card.title,
            card => html`
              <article class=${classMap({ card: true, invisible: !card.visible })}>
                <h4 class="card-title">${card.title}</h4>
                ${
                  card.mounted
                    ? html`<lit-demo-button .button=${card.button}></lit-demo-button>`
                    : html`<div class="slot-empty">unmounted</div>`
                }
                ${card.description ? html`<p class="card-desc">${card.description}</p>` : nothing}
                ${
                  card.toggle
                    ? html`<button type="button" class="btn" @click=${card.toggle.flip}>
                        ${card.toggle.label}
                      </button>`
                    : nothing
                }
              </article>
            `
          )}
        </div>
      </section>
    `
  )
