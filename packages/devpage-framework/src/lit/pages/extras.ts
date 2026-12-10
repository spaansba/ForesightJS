import { LitElement, css, html } from "lit"
import { repeat } from "lit/directives/repeat.js"
import { ForesightController, foresight, type ForesightOptions } from "@foresightjs/lit"
import { demoState, statsRows } from "../../shared/demo"
import { LightElement, StoreController, define } from "../base"
import { rows } from "../ui"

// A real shadow root, to check registration and prediction inside encapsulated DOM.
class ShadowTarget extends LitElement {
  static override styles = css`
    button {
      width: 10rem;
      height: 10rem;
      border: 0;
      background: #e9d5ff;
      font: inherit;
      font-weight: 500;
    }
    button[data-foresight-status="succeeded"] {
      background: #a855f7;
      color: white;
    }
  `

  readonly target = new ForesightController(this, { name: "shadow-dom", callback: () => {} })

  override render() {
    return html`<button type="button" ${this.target.attach}>shadow-dom</button>`
  }
}
define("lit-shadow-target", ShadowTarget)

const optionsA: ForesightOptions = { name: "options-a", callback: () => {} }
const optionsB: ForesightOptions = { name: "options-b", callback: () => {} }

class ExtrasPage extends LightElement {
  static override properties = {
    directiveEnabled: { state: true },
    swappable: { state: true },
    tasks: { state: true },
  }
  declare directiveEnabled: boolean
  declare swappable: ForesightOptions
  declare tasks: number[]

  readonly #demo = new StoreController(this, demoState)
  readonly #fixed = new ForesightController(this, { name: "fixed-options", callback: () => {} })
  readonly #swapped = new ForesightController(this, () => this.swappable)
  readonly #getter = new ForesightController(this, () => ({
    name: "getter",
    callback: () => {},
    reactivateAfter: this.#demo.value.reactivateAfter,
  }))

  constructor() {
    super()
    this.directiveEnabled = true
    this.swappable = optionsA
    this.tasks = [1, 2, 3]
  }

  override render() {
    const { reactivateAfter } = this.#demo.value

    return html`
      <main class="page">
        <h1 class="page-title">Lit specific</h1>
        <p class="page-intro">
          The shared pages use <code>ForesightController</code> with a getter. These cover the rest.
        </p>

        <section class="section">
          <div class="section-header"><h3 class="section-title">\${foresight()}</h3></div>
          <div class="cards">
            <article class="card">
              <h4 class="card-title">Plain options</h4>
              <button
                type="button"
                class="target size-40 bg-blue-200"
                ${foresight({ name: "directive-plain", callback: () => {} })}
              >
                directive-plain
              </button>
            </article>
            <article class="card">
              <h4 class="card-title">Options from state</h4>
              <button
                type="button"
                class="target size-40 bg-green-200"
                ${foresight({
                  name: "directive-hitslop",
                  callback: () => {},
                  hitSlop: { top: 20, bottom: 40, left: 20, right: 20 },
                  reactivateAfter,
                })}
              >
                asymmetric hitSlop
              </button>
            </article>
            <article class="card">
              <h4 class="card-title">Reactive enabled</h4>
              <button
                type="button"
                class="target size-40 ${this.directiveEnabled ? "bg-teal-200" : "bg-gray-300 text-gray-500"}"
                ${foresight({
                  name: "directive-enabled",
                  callback: () => {},
                  enabled: this.directiveEnabled,
                })}
              >
                ${this.directiveEnabled ? "enabled" : "disabled"}
              </button>
              <button
                type="button"
                class="btn"
                @click=${() => {
                  this.directiveEnabled = !this.directiveEnabled
                }}
              >
                enabled: ${this.directiveEnabled ? "on" : "off"}
              </button>
            </article>
          </div>
        </section>

        <section class="section">
          <div class="section-header">
            <h3 class="section-title">ForesightController option forms</h3>
          </div>
          <div class="cards">
            <article class="card">
              <h4 class="card-title">Plain object</h4>
              <button type="button" class="target size-40 bg-blue-200" ${this.#fixed.attach}>
                fixed-options
              </button>
              ${rows(statsRows(this.#fixed.state))}
            </article>
            <article class="card">
              <h4 class="card-title">Swappable object</h4>
              <button type="button" class="target size-40 bg-blue-200" ${this.#swapped.attach}>
                ${this.swappable.name}
              </button>
              ${rows(statsRows(this.#swapped.state))}
              <button
                type="button"
                class="btn"
                @click=${() => {
                  this.swappable = this.swappable === optionsA ? optionsB : optionsA
                }}
              >
                swap options
              </button>
            </article>
            <article class="card">
              <h4 class="card-title">Getter</h4>
              <button type="button" class="target size-40 bg-blue-200" ${this.#getter.attach}>
                getter
              </button>
              ${rows(statsRows(this.#getter.state))}
              <p class="card-desc">
                Tracks reactivateAfter (${reactivateAfter}ms) from the top bar.
              </p>
            </article>
            <article class="card">
              <h4 class="card-title">Shadow DOM</h4>
              <lit-shadow-target></lit-shadow-target>
              <p class="card-desc">Registered inside the shadow root of a child component.</p>
            </article>
          </div>
        </section>

        <section class="section">
          <div class="section-header">
            <h3 class="section-title">Keyed repeat of directives</h3>
            <div class="flex gap-2">
              <button
                type="button"
                class="btn"
                @click=${() => {
                  this.tasks = [...this.tasks, (this.tasks.at(-1) ?? 0) + 1]
                }}
              >
                add
              </button>
              <button
                type="button"
                class="btn"
                @click=${() => {
                  this.tasks = this.tasks.slice(0, -1)
                }}
              >
                remove
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-3">
            ${repeat(
              this.tasks,
              task => task,
              task => html`
                <button
                  type="button"
                  class="target size-20 bg-gray-200"
                  ${foresight({ name: `task-${task}`, callback: () => {} })}
                >
                  task ${task}
                </button>
              `
            )}
          </div>
        </section>
      </main>
    `
  }
}
define("lit-page-extras", ExtrasPage)
