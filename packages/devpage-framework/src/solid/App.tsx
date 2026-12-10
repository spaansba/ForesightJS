/** @jsxImportSource @solidjs/web */
import { createMemo, createSignal, For, Loading, onSettled, type Component } from "solid-js"
import { Dynamic } from "@solidjs/web"
import { foresight } from "@foresightjs/solid"
import { PAGES, type PageId } from "../shared/pages"

type Page = (typeof PAGES)[number]

const routeImports: Record<PageId, () => Promise<{ default: Component }>> = {
  home: () => import("./pages/home"),
  elements: () => import("./pages/elements"),
  mass: () => import("./pages/mass"),
  events: () => import("./pages/events"),
  extras: () => import("./pages/extras"),
}

const pageFromPath = () => PAGES.find(page => page.path === location.pathname) ?? PAGES[0]

const App = () => {
  const [current, setCurrent] = createSignal<Page>(pageFromPath())
  const CurrentPage = createMemo(() => routeImports[current().id]().then(module => module.default))

  const navigate = (event: MouseEvent, page: Page) => {
    event.preventDefault()
    history.pushState(null, "", page.path)
    setCurrent(page)
  }

  onSettled(() => {
    const onPopState = () => setCurrent(pageFromPath())
    window.addEventListener("popstate", onPopState)

    return () => window.removeEventListener("popstate", onPopState)
  })

  return (
    <div class="shell">
      <header class="topnav">
        <div class="topnav-inner">
          <span class="topnav-brand">ForesightJS Solid</span>
          <nav class="topnav-links">
            <For each={PAGES}>
              {page => (
                <a
                  href={page.path}
                  class="topnav-link"
                  onClick={event => navigate(event, page)}
                  ref={foresight({ name: `nav-${page.id}`, callback: routeImports[page.id] })}
                >
                  {page.label}
                </a>
              )}
            </For>
          </nav>
        </div>
      </header>
      <Loading>
        <Dynamic component={CurrentPage()} />
      </Loading>
    </div>
  )
}

export default App
