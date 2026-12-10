import { LitElement, html } from "lit"
import { ForesightController, foresight } from "../../src/index"

export class HydrateHost extends LitElement {
  readonly about = new ForesightController(this, { callback: () => {}, name: "about" })

  override render() {
    return html`<a href="/about" ${this.about.attach}>${this.about.state.status}</a>
      <a href="/faq" ${foresight({ callback: () => {}, name: "faq" })}>FAQ</a>`
  }
}

if (!customElements.get("hydrate-host")) {
  customElements.define("hydrate-host", HydrateHost)
}
