import { html } from "lit"
import { keyed } from "lit/directives/keyed.js"
import { foresight } from "@foresightjs/lit"
import { clampCount } from "../../shared/demo"
import { LightElement, define } from "../base"

class MassPage extends LightElement {
  static override properties = {
    resetKey: { state: true },
    hitCount: { state: true },
    count: { state: true },
  }
  declare resetKey: number
  declare hitCount: number
  declare count: number

  constructor() {
    super()
    this.resetKey = 0
    this.hitCount = 0
    this.count = 1000
  }

  readonly #onHit = () => {
    this.hitCount++
  }

  #resetTest() {
    this.resetKey++
    this.hitCount = 0
  }

  override render() {
    return html`
      <main class="page">
        <div class="page-header">
          <div>
            <h1 class="page-title">Mass performance test</h1>
            <p class="page-intro">
              ${this.count.toLocaleString()} registered elements. Hover to trigger callbacks.
            </p>
          </div>
          <div class="flex items-center gap-4 text-xs">
            <span class="font-mono">${this.hitCount} hits</span>
            <label class="flex items-center gap-2">
              Count
              <input
                type="number"
                min="1"
                max="10000"
                class="input"
                .value=${String(this.count)}
                @input=${(event: InputEvent) => {
                  this.count = clampCount(Number((event.currentTarget as HTMLInputElement).value))
                }}
              />
            </label>
            <button type="button" class="btn" @click=${() => this.#resetTest()}>Reset test</button>
          </div>
        </div>
        ${keyed(
          this.resetKey,
          html`
            <div class="flex flex-wrap gap-1">
              ${Array.from(
                { length: this.count },
                (_, i) => html`
                  <button
                    type="button"
                    class="flex items-center justify-center size-10 text-xs font-medium border bg-white text-gray-700 border-gray-300 data-[status=succeeded]:bg-emerald-500 data-[status=succeeded]:text-white data-[status=succeeded]:border-emerald-600"
                    ${foresight({ hitSlop: 0, callback: this.#onHit })}
                  >
                    ${i}
                  </button>
                `
              )}
            </div>
          `
        )}
      </main>
    `
  }
}
define("lit-page-mass", MassPage)
