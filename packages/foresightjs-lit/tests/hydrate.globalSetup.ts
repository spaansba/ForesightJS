import { render } from "@lit-labs/ssr"
import { collectResultSync } from "@lit-labs/ssr/lib/render-result.js"
import { html } from "lit"
import type { TestProject } from "vite-plus/test/node"
import "./fixtures/hydrate-host"

declare module "vite-plus/test" {
  interface ProvidedContext {
    ssrMarkup: string
  }
}

export default (project: TestProject) => {
  project.provide("ssrMarkup", collectResultSync(render(html`<hydrate-host></hydrate-host>`)))
}
