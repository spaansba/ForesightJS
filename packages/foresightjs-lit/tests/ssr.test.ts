import { afterEach, expect, it } from "vite-plus/test"
import { render } from "@lit-labs/ssr"
import { LitElementRenderer } from "@lit-labs/ssr/lib/lit-element-renderer.js"
import { collectResultSync } from "@lit-labs/ssr/lib/render-result.js"
import { LitElement, html } from "lit"
import { ForesightManager } from "js.foresight"
import { ForesightController, ForesightEventController, foresight } from "../src/index"

class SsrHost extends LitElement {
  readonly about = new ForesightController(this, () => ({ callback: () => {}, name: "about" }))
  readonly events = new ForesightEventController(this, "elementRegistered", () => {})

  override render() {
    return html`<a href="/about" ${this.about.attach}>${this.about.state.status}</a>
      <a href="/faq" ${foresight({ callback: () => {} })}>FAQ</a>`
  }
}
customElements.define("ssr-host", SsrHost)

afterEach(() => {
  LitElementRenderer.renderOptions.length = 0
})

it.each([false, true])(
  "renders without initializing the manager (connectedCallback: %s)",
  connectedCallback => {
    LitElementRenderer.renderOptions.push(() => ({ connectedCallback }))
    const markup = collectResultSync(render(html`<ssr-host></ssr-host>`))
    expect(typeof window).toBe("undefined")
    expect(markup).toContain('href="/about"')
    expect(markup).toContain("idle")
    expect(ForesightManager.isInitiated).toBe(false)
  }
)
