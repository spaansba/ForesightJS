import { html } from "lit"
import { demoState, ELEMENT_SECTIONS, viewSections } from "../../shared/demo"
import { LightElement, StoreController, define } from "../base"
import { sections } from "../ui"

class ElementsPage extends LightElement {
  readonly #demo = new StoreController(this, demoState)

  override render() {
    return html`<main class="page">
      ${sections(viewSections(ELEMENT_SECTIONS, this.#demo.value))}
    </main>`
  }
}
define("lit-page-elements", ElementsPage)
