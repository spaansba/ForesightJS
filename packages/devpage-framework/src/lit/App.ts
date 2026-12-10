import { html } from "lit"
import { until } from "lit/directives/until.js"
import { foresight } from "@foresightjs/lit"
import { PAGES, type PageId } from "../shared/pages"
import { LightElement, define } from "./base"

type Page = (typeof PAGES)[number]

const routeImports: Record<PageId, () => Promise<unknown>> = {
  home: () => import("./pages/home"),
  elements: () => import("./pages/elements"),
  mass: () => import("./pages/mass"),
  events: () => import("./pages/events"),
  extras: () => import("./pages/extras"),
}

const pageFromPath = () => PAGES.find(page => page.path === location.pathname) ?? PAGES[0]

class App extends LightElement {
  static override properties = { current: { state: true } }
  declare current: Page
  #page?: Promise<HTMLElement>

  constructor() {
    super()
    this.current = pageFromPath()
  }

  readonly #onPopState = () => {
    this.current = pageFromPath()
  }

  override connectedCallback() {
    super.connectedCallback()
    window.addEventListener("popstate", this.#onPopState)
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener("popstate", this.#onPopState)
  }

  override willUpdate() {
    const { id } = this.current
    this.#page = routeImports[id]().then(() => document.createElement(`lit-page-${id}`))
  }

  #navigate(event: MouseEvent, page: Page) {
    event.preventDefault()
    history.pushState(null, "", page.path)
    this.current = page
  }

  override render() {
    return html`
      <div class="shell">
        <header class="topnav">
          <div class="topnav-inner">
            <span class="topnav-brand">ForesightJS Lit</span>
            <nav class="topnav-links">
              ${PAGES.map(
                page => html`
                  <a
                    href=${page.path}
                    class="topnav-link"
                    @click=${(event: MouseEvent) => this.#navigate(event, page)}
                    ${foresight({ name: `nav-${page.id}`, callback: routeImports[page.id] })}
                  >
                    ${page.label}
                  </a>
                `
              )}
            </nav>
          </div>
        </header>
        ${until(this.#page)}
      </div>
    `
  }
}
define("lit-app", App)
